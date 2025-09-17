# Express Test App with Kombo Integration (TypeScript)

This Express.js application includes integration with the Kombo SDK to fetch employee data. The project is built with TypeScript for better type safety and developer experience.

## Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Create a `.env` file in the root directory with your Kombo credentials:
   ```
   KOMBO_API_KEY=your_actual_api_key_here
   KOMBO_INTEGRATION_ID=your_actual_integration_id_here
   ```

3. Build the TypeScript project:
   ```bash
   pnpm run build
   ```

4. Start the development server:
   ```bash
   # For TypeScript development (with hot reload)
   pnpm run dev:ts
   
   # Or run the compiled JavaScript
   pnpm run start:ts
   ```

## Project Structure

```
src/
├── lib/
│   └── komboClient.ts      # Reusable Kombo SDK client
├── routes/
│   ├── employees.ts        # Employee API endpoints
│   ├── index.ts           # Home page route
│   └── users.ts           # Users route
├── types/
│   └── kombo.d.ts         # TypeScript declarations for Kombo SDK
├── app.ts                 # Main Express application
└── bin/
    └── www.ts             # Server entry point
```

## API Endpoints

### Employees
- `GET /employees` - Fetch all employees
- `GET /employees/:id` - Fetch a specific employee by ID
- `GET /employees/page/:page` - Fetch employees with pagination
- `GET /employees/status/config` - Check Kombo client configuration status

## Environment Variables

- `KOMBO_API_KEY` - Your Kombo API key
- `KOMBO_INTEGRATION_ID` - Your Kombo integration ID

## Development

### TypeScript Development
```bash
# Run with ts-node for development
pnpm run dev:ts

# Compile TypeScript to JavaScript
pnpm run build

# Run compiled JavaScript
pnpm run start:ts
```

### Features
- **Type Safety**: Full TypeScript support with proper type definitions
- **Reusable Client**: Modular Kombo client with configuration validation
- **Error Handling**: Comprehensive error handling and validation
- **Pagination Support**: Built-in pagination for large employee datasets
- **Configuration Status**: Endpoint to check if Kombo is properly configured

## Usage

Once the server is running, you can make requests to:
- `http://localhost:3000/employees` - Get all employees
- `http://localhost:3000/employees/{id}` - Get a specific employee
- `http://localhost:3000/employees/page/1` - Get employees with pagination
- `http://localhost:3000/employees/status/config` - Check configuration

The API will return JSON responses with employee data from your Kombo integration.
# speakeasy-express-testing
