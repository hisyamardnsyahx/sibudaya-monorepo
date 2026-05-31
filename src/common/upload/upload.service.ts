import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadService {
  /**
   * Delete a file from disk if it exists.
   * @param filePath relative path stored in DB (e.g. "uploads/proposal/file.pdf")
   */
  deleteFile(filePath: string | null | undefined): void {
    if (!filePath) return;
    const abs = path.join(process.cwd(), filePath);
    if (fs.existsSync(abs)) {
      fs.unlinkSync(abs);
    }
  }

  /**
   * Build the public-accessible path to store in DB.
   * multer destination is already relative from project root.
   */
  buildFilePath(destination: string, filename: string): string {
    return path.join(destination, filename).replace(/\\/g, '/');
  }

  /**
   * Build DB path directly from multer file metadata.
   */
  buildFilePathFromMulter(file: Express.Multer.File): string {
    const relativeDestination = path
      .relative(process.cwd(), file.destination)
      .replace(/\\/g, '/');

    return this.buildFilePath(relativeDestination, file.filename);
  }

  moveMulterFileToFolder(
    file: Express.Multer.File,
    folder: 'uploads/sertifikat' | 'uploads/ktp',
  ): string {
    const currentPath = path.join(file.destination, file.filename);
    const targetDirectory = path.join(process.cwd(), folder);
    const targetPath = path.join(targetDirectory, file.filename);

    fs.mkdirSync(targetDirectory, { recursive: true });
    if (fs.existsSync(currentPath) && currentPath !== targetPath) {
      fs.renameSync(currentPath, targetPath);
    }

    return this.buildFilePath(folder, file.filename);
  }

  /**
   * Replace an existing file with a newly uploaded multer file.
   * Returns the new DB path.
   */
  replaceFileFromMulter(
    file: Express.Multer.File,
    oldFilePath?: string | null,
  ): string {
    if (oldFilePath) {
      this.deleteFile(oldFilePath);
    }

    return this.buildFilePathFromMulter(file);
  }
}
