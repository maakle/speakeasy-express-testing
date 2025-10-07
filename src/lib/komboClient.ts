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

export interface KomboClientConfig {
  apiKey: string;
  integrationId: string;
}

export class KomboClient {
  private client: Kombo | null = null;
  private apiKey: string;
  private integrationId: string;
  private isConfigured: boolean;

  constructor() {
    this.apiKey = process.env.KOMBO_API_KEY || '';
    this.integrationId = process.env.KOMBO_INTEGRATION_ID || '';
    this.isConfigured = this.validateConfiguration();
    
    if (this.isConfigured) {
      this.initializeClient();
    }
  }

  private validateConfiguration(): boolean {
    const missingConfig: string[] = [];
    
    if (!this.apiKey || this.apiKey === 'your_api_key_here') {
      missingConfig.push('KOMBO_API_KEY');
    }
    
    if (!this.integrationId || this.integrationId === 'your_integration_id_here') {
      missingConfig.push('KOMBO_INTEGRATION_ID');
    }

    if (missingConfig.length > 0) {
      console.warn(`Kombo client not configured. Missing: ${missingConfig.join(', ')}`);
      return false;
    }

    return true;
  }

  private initializeClient(): void {
    this.client = new Kombo({
      apiKey: this.apiKey,
      server: 'eu',
    });
  }


  async getEmployees(options: Omit<GetHrisEmployeesRequest, 'xIntegrationId'> = {}): Promise<KomboResponse<Employee[]>> {
    if (!this.isConfigured || !this.client) {
      throw new Error('Kombo client not configured. Please set KOMBO_API_KEY and KOMBO_INTEGRATION_ID environment variables.');
    }

    const defaultOptions: GetHrisEmployeesRequest = {
      xIntegrationId: this.integrationId,
      pageSize: 100,
      ...options
    };


    try {
      console.log('🔍 Making API call to Kombo...');
      const result = await this.client.employees.list(
        defaultOptions
      ); 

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

  isClientConfigured(): boolean {
    return this.isConfigured;
  }

  getConfigurationStatus(): {
    configured: boolean;
    apiKeySet: boolean;
    integrationIdSet: boolean;
  } {
    return {
      configured: this.isConfigured,
      apiKeySet: !!(this.apiKey && this.apiKey !== 'your_api_key_here'),
      integrationIdSet: !!(this.integrationId && this.integrationId !== 'your_integration_id_here')
    };
  }
}

// Export a singleton instance
export const komboClient = new KomboClient();
