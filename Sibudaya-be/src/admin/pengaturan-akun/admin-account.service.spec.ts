import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AdminAccountService } from './admin-account.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { CreateAdminAccountDto } from './dto/admin-account.dto';

jest.mock('bcryptjs');

type MockUsers = {
  findMany: jest.Mock;
  findFirst: jest.Mock;
  findUnique: jest.Mock;
  create: jest.Mock;
  update: jest.Mock;
  delete: jest.Mock;
  count: jest.Mock;
};

type MockPrisma = {
  users: MockUsers;
};

describe('AdminAccountService', () => {
  let service: AdminAccountService;
  let prismaService: MockPrisma;

  const mockAdmin = {
    user_id: 'admin-001',
    first_name: 'Admin',
    last_name: 'One',
    email: 'admin@fasilitasi.go.id',
    no_telp: '081234567890',
    address: 'Jl. Malioboro No. 10',
    role: 'ADMIN',
    is_email_verified: true,
    avatar_file: null,
    created_at: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminAccountService,
        {
          provide: PrismaService,
          useValue: {
            users: {
              findMany: jest.fn(),
              findFirst: jest.fn(),
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
              count: jest.fn(),
            },
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
            getOrThrow: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AdminAccountService>(AdminAccountService);
    prismaService = module.get<MockPrisma>(PrismaService as never);

    jest.clearAllMocks();
  });

  describe('createAdmin', () => {
    const validDto: CreateAdminAccountDto = {
      first_name: 'Admin',
      last_name: 'Two',
      email: 'admin2@fasilitasi.go.id',
      no_telp: '081234567891',
      address: 'Jl. Ahmad Yani No. 5',
      password: 'ValidPassword123!',
      confirm_password: 'ValidPassword123!',
    };

    it('should create admin with explicit login_type=EMAIL in persist payload', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      prismaService.users.findUnique.mockResolvedValue(null);
      prismaService.users.create.mockResolvedValue({
        ...mockAdmin,
        email: validDto.email,
        first_name: validDto.first_name,
        last_name: validDto.last_name,
        no_telp: validDto.no_telp,
        address: validDto.address,
      });

      const result = await service.createAdmin(validDto);

      // Verify Prisma.users.create was called with login_type='EMAIL'
      expect(prismaService.users.create).toHaveBeenCalledWith({
        data: {
          first_name: validDto.first_name,
          last_name: validDto.last_name,
          email: validDto.email.toLowerCase(),
          no_telp: validDto.no_telp,
          address: validDto.address,
          password_hash: 'hashed_password',
          role: 'ADMIN',
          login_type: 'EMAIL', // EXPLICIT: Policy-critical field must not rely on schema default
          is_email_verified: true,
        },
        select: expect.any(Object) as unknown as object,
      });

      expect(result).toMatchObject({
        first_name: validDto.first_name,
        last_name: validDto.last_name,
        email: validDto.email,
        role: 'ADMIN',
      });
    });

    it('should preserve admin role on creation', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      prismaService.users.findUnique.mockResolvedValue(null);
      prismaService.users.create.mockResolvedValue({
        ...mockAdmin,
        email: validDto.email,
      });

      await service.createAdmin(validDto);

      const callArgs = (
        prismaService.users.create.mock.calls as [[{ data: { role: string } }]]
      )[0][0];
      expect(callArgs.data.role).toBe('ADMIN');
    });

    it('should throw ConflictException if email already exists', async () => {
      prismaService.users.findUnique.mockResolvedValue(mockAdmin);

      await expect(service.createAdmin(validDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw BadRequestException if password and confirm_password do not match', async () => {
      const mismatchedDto = {
        ...validDto,
        confirm_password: 'DifferentPassword123!',
      };

      await expect(service.createAdmin(mismatchedDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should hash password with bcrypt', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      prismaService.users.findUnique.mockResolvedValue(null);
      prismaService.users.create.mockResolvedValue({
        ...mockAdmin,
        email: validDto.email,
      });

      await service.createAdmin(validDto);

      expect(bcrypt.hash).toHaveBeenCalledWith(validDto.password, 12);
    });

    it('should set is_email_verified=true for new admin accounts', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      prismaService.users.findUnique.mockResolvedValue(null);
      prismaService.users.create.mockResolvedValue({
        ...mockAdmin,
        email: validDto.email,
      });

      await service.createAdmin(validDto);

      const callArgs = (
        prismaService.users.create.mock.calls as [
          [{ data: { is_email_verified: boolean } }],
        ]
      )[0][0];
      expect(callArgs.data.is_email_verified).toBe(true);
    });

    it('should normalize email to lowercase', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      prismaService.users.findUnique.mockResolvedValue(null);
      prismaService.users.create.mockResolvedValue({
        ...mockAdmin,
        email: validDto.email.toLowerCase(),
      });

      const dtoWithUppercaseEmail = {
        ...validDto,
        email: 'ADMIN2@FASILITASI.GO.ID',
      };

      await service.createAdmin(dtoWithUppercaseEmail);

      const callArgs = (
        prismaService.users.create.mock.calls as [[{ data: { email: string } }]]
      )[0][0];
      expect(callArgs.data.email).toBe('admin2@fasilitasi.go.id');
    });

    it('should trim whitespace from input fields', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      prismaService.users.findUnique.mockResolvedValue(null);
      prismaService.users.create.mockResolvedValue({
        ...mockAdmin,
        email: validDto.email,
      });

      const dtoWithWhitespace = {
        ...validDto,
        first_name: '  Admin  ',
        last_name: '  Two  ',
        no_telp: '  081234567891  ',
        address: '  Jl. Ahmad Yani No. 5  ',
      };

      await service.createAdmin(dtoWithWhitespace);

      const callArgs = (
        prismaService.users.create.mock.calls as [
          [
            {
              data: {
                first_name: string;
                last_name: string;
                no_telp: string;
                address: string;
              };
            },
          ],
        ]
      )[0][0];
      expect(callArgs.data.first_name).toBe('Admin');
      expect(callArgs.data.last_name).toBe('Two');
      expect(callArgs.data.no_telp).toBe('081234567891');
      expect(callArgs.data.address).toBe('Jl. Ahmad Yani No. 5');
    });
  });

  describe('findAllAdmins', () => {
    it('should return all admins', async () => {
      prismaService.users.findMany.mockResolvedValue([mockAdmin]);

      const result = await service.findAllAdmins();

      expect(prismaService.users.findMany).toHaveBeenCalledWith({
        where: { role: 'ADMIN' },
        select: expect.any(Object) as unknown as object,
        orderBy: { created_at: 'desc' },
      });
      expect(result).toEqual([mockAdmin]);
    });
  });

  describe('findAdminById', () => {
    it('should return admin by ID', async () => {
      prismaService.users.findFirst.mockResolvedValue(mockAdmin);

      const result = await service.findAdminById(mockAdmin.user_id);

      expect(result).toMatchObject({
        user_id: mockAdmin.user_id,
        email: mockAdmin.email,
      });
    });

    it('should throw NotFoundException if admin not found', async () => {
      prismaService.users.findFirst.mockResolvedValue(null);

      await expect(service.findAdminById('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
