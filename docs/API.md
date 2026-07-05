# Hospital Platform API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | Public | Register (default role: patient) |
| POST | `/auth/login` | Public | Login, returns JWT |

## Dashboard & Hospital

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/dashboard` | Public | Home dashboard data |
| GET | `/hospital` | Public | Hospital information |
| PUT | `/hospital` | Admin | Update hospital info |

## Doctors & Departments

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/doctors` | Public | List/search/filter doctors |
| GET | `/doctors/:id` | Public | Doctor details |
| POST/PUT/DELETE | `/doctors` | Admin | CRUD doctors |
| GET | `/departments` | Public | List departments |
| GET | `/departments/:id` | Public | Department + doctors |

## Appointments

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/appointments` | User | List appointments |
| POST | `/appointments` | User | Book appointment |
| PUT | `/appointments/:id/status` | Staff | Approve/reject |
| PUT | `/appointments/:id/cancel` | User | Cancel |
| GET | `/appointments/availability/:doctorId` | User | Available slots |

## Patients, Lab, Pharmacy

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET/POST/PUT | `/patients` | Staff | Patient CRUD |
| GET | `/lab/tests` | Public | Available lab tests |
| POST | `/lab/book` | User | Book lab test |
| GET | `/pharmacy` | Public | Medicine list |

## Blood Bank, Insurance, Emergency

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/blood-bank` | Public | Blood stock |
| GET | `/insurance` | Public | Insurance providers |
| GET | `/emergency` | Public | Emergency services |

## AI Chat

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/chat` | User | RAG + live DB chat |
| GET | `/chat/history` | User | Chat history |

## Admin & Search

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/stats` | Admin | Platform statistics |
| GET | `/search?q=` | Public | Global search |
| GET | `/reports?type=` | Staff | Generate reports |

## Roles

`patient`, `receptionist`, `doctor`, `nurse`, `laboratory_staff`, `pharmacist`, `administrator`

## Seed Credentials

- Admin: `admin@citycare.com` / `admin123`
- Reception: `reception@citycare.com` / `reception123`
- Patient: `patient1@test.com` / `patient123`
