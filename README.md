# Pokemon Server - NestJS Backend

A NestJS-based backend service for managing Pokemon data with MongoDB integration and external PokeAPI integration. This is part of a larger multi-application system that includes authentication, Pokemon management, and a modern Angular frontend.

## 🚀 Features

- **Pokemon Management**: CRUD operations for Pokemon entities
- **External API Integration**: Fetches Pokemon data from PokeAPI
- **MongoDB Integration**: Persistent storage with Mongoose ODM
- **JWT Authentication**: Secure endpoints with JWT tokens
- **Swagger Documentation**: Interactive API documentation
- **Comprehensive Testing**: Unit tests with Jest
- **Docker Support**: Containerized deployment

## 🏗️ Project Structure

### System Architecture Overview

This is a **microservices-based multi-application system** with the following components:

```
multi-app-system/
├── 🐳 docker-compose.yml          # Main orchestration file
├── 📁 backend/                    # Backend services
│   ├── 🔐 auth-server-nest/      # Authentication & User Management
│   ├── 🎮 pokemon-server-nest/   # Pokemon Management Service (this service)
│   └── 📊 data/                  # MongoDB data persistence
│       └── mongo-data/           # Database files
├── 🖥️ client/                    # Angular Frontend Application
│   ├── 📱 src/app/               # Angular application code
│   ├── 🎨 styles.scss            # Global styling
│   ├── 🐳 Dockerfile             # Frontend containerization
│   └── 🌐 nginx.conf             # Web server configuration
└── 📖 README.md                  # System-wide documentation
```

### Backend Services Architecture

#### 🔐 **Auth Server** (`backend/auth-server-nest/`)
- **Port**: 9896 (external), 3000 (internal)
- **Purpose**: User authentication, JWT token management, user registration/login
- **Database**: MongoDB (`authdb`)
- **Key Features**:
  - User registration and login
  - JWT token generation and validation
  - Password hashing with bcrypt
  - User role management
  - Swagger API documentation

#### 🎮 **Pokemon Server** (`backend/pokemon-server-nest/`) - **This Service**
- **Port**: 9899 (external), 3000 (internal)
- **Purpose**: Pokemon CRUD operations, external API integration
- **Database**: MongoDB (`pokemonsdb`)
- **Key Features**:
  - Pokemon management (CRUD)
  - PokeAPI integration for data fetching
  - JWT authentication integration
  - Swagger API documentation
  - Comprehensive test coverage

### Frontend Architecture (`client/`)

#### 🖥️ **Angular Application**
- **Port**: 9898 (external), 80 (internal)
- **Framework**: Angular 16 with TypeScript
- **UI Framework**: Angular Material + Bootstrap 5
- **Key Components**:
  - **Authentication**: Login/Register components
  - **Pokemon Dashboard**: Pokemon list, management interface
  - **Navigation**: Responsive navbar with authentication state
  - **Guards**: Route protection based on authentication
  - **Interceptors**: JWT token handling for API calls

#### 🎨 **Frontend Structure**
```
client/src/app/
├── 📱 components/                 # Reusable UI components
│   ├── 🔐 login/                 # Authentication components
│   ├── 📝 register/              # User registration
│   └── 🧭 navbar/                # Navigation component
├── 🎯 features/                  # Feature modules
│   └── 🎮 pokemon/               # Pokemon feature module
│       └── pokemon-list/         # Pokemon listing component
├── 🛡️ guards/                    # Route protection
│   └── auth.guard.ts             # Authentication guard
├── 🔌 interceptors/              # HTTP interceptors
│   └── auth.interceptor.ts       # JWT token interceptor
├── 📊 models/                     # Data models and interfaces
├── 🚀 services/                   # Business logic and API calls
└── 🎨 app.component.*            # Root component
```

### Data Layer

#### 🗄️ **MongoDB Database**
- **Port**: 27017
- **Authentication**: Username/password protected
- **Databases**:
  - `authdb`: User accounts and authentication data
  - `pokemonsdb`: Pokemon entities and metadata
- **Persistence**: Data stored in `./backend/data/mongo-data/`

#### 🔗 **Service Communication**
```
┌─────────────┐    JWT Validation    ┌─────────────┐
│   Client    │ ◄──────────────────► │ Auth Server │
│  (Port 9898)│                      │ (Port 9896) │
└─────────────┘                      └─────────────┘
       │                                     │
       │ API Calls                           │
       ▼                                     │
┌─────────────┐                      ┌─────────────┐
│Pokemon Server│ ◄──────────────────► │  MongoDB   │
│ (Port 9899) │                      │ (Port 27017)│
└─────────────┘                      └─────────────┘
```

### Technology Stack

#### 🚀 **Backend Technologies**
- **Framework**: NestJS 11 (Node.js)
- **Language**: TypeScript 5.7
- **Database**: MongoDB 7.0 with Mongoose ODM
- **Authentication**: JWT + Passport.js
- **API Documentation**: Swagger/OpenAPI 3
- **Testing**: Jest + Supertest
- **Containerization**: Docker + Docker Compose

#### 🎨 **Frontend Technologies**
- **Framework**: Angular 16
- **Language**: TypeScript 5.1
- **UI Libraries**: Angular Material + Bootstrap 5
- **State Management**: Angular Services + RxJS
- **HTTP Client**: Angular HttpClient
- **Testing**: Jasmine + Karma
- **Containerization**: Docker + Nginx

#### 🐳 **DevOps & Infrastructure**
- **Containerization**: Docker containers for all services
- **Orchestration**: Docker Compose for local development
- **Web Server**: Nginx for frontend serving
- **Environment Management**: Environment variables per service
- **Network**: Custom bridge network for service communication

### Service Dependencies

```
┌─────────────────┐
│   MongoDB       │ ← Base service (no dependencies)
└─────────────────┘
         ▲
         │
┌─────────────────┐
│  Auth Server    │ ← Depends on MongoDB
└─────────────────┘
         ▲
         │
┌─────────────────┐    ┌─────────────────┐
│ Pokemon Server  │    │    Frontend     │
└─────────────────┘    └─────────────────┘
         ▲                       ▲
         │                       │
         └───────────────────────┘
              Both depend on Auth Server
```

## 🐳 Docker Setup

### Prerequisites
- Docker and Docker Compose installed
- Ports 9899 (Pokemon server) and 27017 (MongoDB) available

### Quick Start with Docker Compose

1. **Start the entire system** (from project root):
```bash
docker-compose up -d
```

2. **Start only Pokemon server and MongoDB**:
```bash
docker-compose up -d mongodb pokemons
```

3. **View running containers**:
```bash
docker-compose ps
```

4. **View logs**:
```bash
docker-compose logs pokemons
docker-compose logs mongodb
```

5. **Stop services**:
```bash
docker-compose down
```

### Individual Docker Commands

1. **Build the Pokemon server image**:
```bash
docker build -t pokemon-server .
```

2. **Run the container**:
```bash
docker run -d \
  --name pokemon-server \
  -p 9899:3000 \
  -e DATABASE_URL=mongodb://mai:pokemons@host.docker.internal:27017/pokemonsdb?authSource=admin \
  -e AUTH_SERVER=http://host.docker.internal:3000 \
  pokemon-server
```

## 📚 Swagger Documentation

### Accessing Swagger UI

Once the server is running, access the interactive API documentation at:

**Local Development**: http://localhost:3000/api
**Docker**: http://localhost:9899/api

### Available Endpoints

The Swagger documentation includes:

- **GET** `/pokemon` - List all Pokemon with pagination and filtering
- **POST** `/pokemon` - Add a new Pokemon
- **PUT** `/pokemon/:id` - Update an existing Pokemon
- **DELETE** `/pokemon/:id` - Delete a Pokemon
- **GET** `/pokemon/seed` - Seed database with Pokemon from PokeAPI

### Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## 🧪 Running Tests

### Prerequisites
- Node.js 18+ installed
- MongoDB running (or use test database)

### Test Commands

1. **Run all tests**:
```bash
npm test
```

2. **Run tests in watch mode**:
```bash
npm run test:watch
```

3. **Run tests with coverage**:
```bash
npm run test:cov
```

4. **Run tests in debug mode**:
```bash
npm run test:debug
```

5. **Run end-to-end tests**:
```bash
npm run test:e2e
```

### Test Coverage

The test suite covers:
- ✅ **PokemonService**: All CRUD operations and business logic
- ✅ **PokemonController**: HTTP endpoint handling
- ✅ **Database operations**: MongoDB queries and error handling
- ✅ **External API integration**: PokeAPI calls and data processing
- ✅ **Error handling**: Various error scenarios and edge cases

Current coverage: **84.14%** statements, **85%** branches, **100%** functions

## 🚀 Development

### Local Development Setup

1. **Install dependencies**:
```bash
npm install
```

2. **Set environment variables**:
```bash
# Create .env file
DATABASE_URL=mongodb://mai:pokemons@localhost:27017/pokemonsdb?authSource=admin
AUTH_SERVER=http://localhost:9896
PORT=3000
```

3. **Start development server**:
```bash
npm run start:dev
```

4. **Build for production**:
```bash
npm run build
npm run start:prod
```

### Available Scripts

- `npm run build` - Build the application
- `npm run start` - Start the application
- `npm run start:dev` - Start in development mode with hot reload
- `npm run start:debug` - Start in debug mode
- `npm run start:prod` - Start production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | MongoDB connection string | Required |
| `AUTH_SERVER` | Auth server URL for JWT validation | Required |
| `PORT` | Server port | 3000 |

### MongoDB Schema

The Pokemon document structure:
```typescript
{
  _id: ObjectId,
  name: string,
  type: string,
  image: string,
  createdAt: Date
}
```

## 📊 API Endpoints

### Public Endpoints
- `GET /health` - Health check

### Protected Endpoints (JWT Required)
- `GET /pokemon` - List Pokemon with pagination
- `POST /pokemon` - Create new Pokemon
- `PUT /pokemon/:id` - Update Pokemon
- `DELETE /pokemon/:id` - Delete Pokemon
- `GET /pokemon/seed` - Seed database

### Query Parameters
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `name` - Filter by Pokemon name
- `type` - Filter by Pokemon type

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**:
   - Ensure MongoDB is running
   - Check connection string and credentials
   - Verify network connectivity

2. **JWT Authentication Errors**:
   - Verify AUTH_SERVER environment variable
   - Check JWT token validity
   - Ensure auth server is accessible

3. **Tests Failing**:
   - Ensure MongoDB is running
   - Check test database configuration
   - Run `npm install` to ensure dependencies

4. **Docker Issues**:
   - Check if ports are available
   - Verify Docker and Docker Compose versions
   - Check container logs: `docker-compose logs pokemons`

### Logs and Debugging

- **Application logs**: Check console output or Docker logs
- **Database logs**: `docker-compose logs mongodb`
- **Network issues**: Verify container networking and port mappings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the UNLICENSED license.
