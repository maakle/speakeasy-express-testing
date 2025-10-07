import { Kombo } from 'kombo';
import { GetHrisEmployeesRequest } from 'kombo/dist/commonjs/models/operations';
import { GetHrisEmployeesPositiveResponse } from 'kombo/dist/commonjs/models/gethrisemployeespositiveresponse';

export interface Employee {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  [key: string]: any;
}

export interface PaginationInfo {
  next?: string;
  previous?: string;
  count?: number;
}

export interface KomboResponse<T> {
  success: boolean;
  data: T;
  total?: number;
  pagination?: PaginationInfo;
  currentPage?: number;
  pageSize?: number;
}

// Single client instance - initialized once
let client: Kombo | null = null;
let isInitialized = false;

// Configuration validation function
function validateConfiguration(apiKey: string): boolean {
  const missingConfig: string[] = [];
  
  if (!apiKey || apiKey === 'your_api_key_here') {
    missingConfig.push('KOMBO_API_KEY');
  }

  if (missingConfig.length > 0) {
    console.warn(`Kombo client not configured. Missing: ${missingConfig.join(', ')}`);
    return false;
  }

  return true;
}

// Initialize client once
function initializeClient(): void {
  if (isInitialized) return;
  
  const apiKey = process.env.KOMBO_API_KEY || '';
  
  if (!validateConfiguration(apiKey)) {
    isInitialized = true; 
    return;
  }

  client = new Kombo({
    apiKey,
    server: 'eu',
  });
  
  isInitialized = true;
}

// Get the initialized client
function getClient(): Kombo {
  if (!isInitialized) {
    initializeClient();
  }
  
  if (!client) {
    throw new Error('Kombo client not configured. Please set KOMBO_API_KEY and KOMBO_INTEGRATION_ID environment variables.');
  }
  
  return client;
}

// Get employees from Kombo API
export async function getEmployees(
  options: Omit<GetHrisEmployeesRequest, 'xIntegrationId'> = {}
): Promise<KomboResponse<Employee[]>> {
  const integrationId = process.env.KOMBO_INTEGRATION_ID || '';
  const komboClient = getClient();
  
  const defaultOptions: GetHrisEmployeesRequest = {
    xIntegrationId: integrationId,
    pageSize: 100,
    ...options
  };

  try {
    console.log('🔍 Making API call to Kombo...');
    const result = await komboClient.employees.list(defaultOptions);

    // Convert PageIterator to array
    const employees: Employee[] = [];
    for await (const page of result) {
      console.log('🔍 Page structure:', JSON.stringify(page, null, 2));
      
      // Type assertion to GetHrisEmployeesPositiveResponse
      const response = page.result as GetHrisEmployeesPositiveResponse;
      
      if (response?.data?.results) {
        console.log('🔍 Found results array with length:', response.data.results.length);
        employees.push(...response.data.results.map(emp => ({
          ...emp,
          email: emp.workEmail
        } as Employee)));
      } else {
        console.log('🔍 No results found in page structure');
      }
    }
    
    return {
      success: true,
      data: employees,
      total: employees.length,
      pagination: { count: employees.length } as PaginationInfo
    };
  } catch (error: any) {
    console.error('Error fetching employees:', error);
    throw new Error(`Failed to fetch employees: ${error.message || 'Unknown error'}`);
  }
}


// Get configuration status
export function getConfigurationStatus(): {
  configured: boolean;
  apiKeySet: boolean;
} {
  const apiKey = process.env.KOMBO_API_KEY || '';
  const configured = validateConfiguration(apiKey);
  
  return {
    configured,
    apiKeySet: !!(apiKey && apiKey !== 'your_api_key_here')
  };
}
