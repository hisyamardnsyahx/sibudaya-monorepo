# Submodule Template (Sequence + API Specification)

Gunakan template ini untuk setiap submodul agar konsisten saat dipindah ke Notion.

## <Submodule Name>

### Overview

Isi ringkasan tujuan teknis submodul.

### Tujuan

- Tujuan 1
- Tujuan 2
- Tujuan 3

### Sequence Diagram

```mermaid
sequenceDiagram
    %% TODO: ganti sesuai flow aktual
    participant C as Client
    participant API as Backend API
    participant DB as Database

    C->>API: TODO request
    API->>DB: TODO query
    DB-->>API: TODO result
    API-->>C: TODO response
```

### API Specification

#### Endpoint: <Endpoint Name>

#### Request

- Method: `<METHOD>`
- URL: `<URL>`
- Auth: `<PUBLIC/JWT>`
- Role: `<Role jika ada>`

Headers:

```json
{
  "Content-Type": "application/json"
}
```

Body:

```json
{
  "field": "value"
}
```

#### Response - Success (<HTTP Status>)

```json
{
  "message": "success"
}
```

#### Error Codes

| HTTP Code | Message               | Description                 |
| --------- | --------------------- | --------------------------- |
| 400       | Bad Request           | Validasi request gagal      |
| 401       | Unauthorized          | Token tidak valid/tidak ada |
| 403       | Forbidden             | Role tidak diizinkan        |
| 404       | Not Found             | Resource tidak ditemukan    |
| 409       | Conflict              | Data duplikat               |
| 500       | Internal Server Error | Error internal server       |
