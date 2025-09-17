import { Kombo } from 'kombo';
import { GetHrisEmployeesRequest, GetHrisEmployeesResponse } from 'kombo/dist/commonjs/models/operations';

export interface Employee {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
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
      serverURL: 'https://api.kombo.dev/v1',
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
      const result = await this.client.hris.getEmployees(
        defaultOptions
      );

      // Convert PageIterator to array
      const employees: Employee[] = [];
      for await (const page of result) {
        console.log('🔍 Page structure:', JSON.stringify(page, null, 2));
        if (page.result && 'data' in page.result && page.result.data && 'results' in page.result.data) {
          console.log('🔍 Found results array with length:', page.result.data.results.length);
          employees.push(...(page.result.data.results as any[]).map(emp => ({
            id: emp.id,
            firstName: emp.first_name,
            lastName: emp.last_name,
            email: emp.work_email,
            ...emp
          })));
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

  async getEmployeeById(employeeId: string): Promise<KomboResponse<Employee>> {
    if (!this.isConfigured || !this.client) {
      throw new Error('Kombo client not configured. Please set KOMBO_API_KEY and KOMBO_INTEGRATION_ID environment variables.');
    }

    try {
      // First, get all employees and find the specific one
      const result = await this.getEmployees();
      
      const employee = result.data.find(emp => emp.id === employeeId);
      
      if (!employee) {
        throw new Error(`Employee not found with ID: ${employeeId}`);
      }

      return {
        success: true,
        data: employee
      };
    } catch (error: any) {
      console.error('Error fetching employee:', error);
      throw error;
    }
  }

  async getEmployeesByPage(page: number = 1, pageSize: number = 100): Promise<KomboResponse<Employee[]>> {
    if (!this.isConfigured || !this.client) {
      throw new Error('Kombo client not configured. Please set KOMBO_API_KEY and KOMBO_INTEGRATION_ID environment variables.');
    }

    try {
      const requestOptions: GetHrisEmployeesRequest = {
        xIntegrationId: this.integrationId,
        pageSize: pageSize,
        cursor: page > 1 ? `page_${page}` : undefined
      };
      
      const result = await this.client!.hris.getEmployees(requestOptions);
      
      // Convert PageIterator to array
      const employees: Employee[] = [];
      for await (const page of result) {
        if (page.result && 'data' in page.result && page.result.data && 'results' in page.result.data) {
          employees.push(...(page.result.data.results as any[]).map(emp => ({
            id: emp.id,
            firstName: emp.first_name,
            lastName: emp.last_name,
            email: emp.work_email,
            ...emp
          })));
        }
      }
      
      return {
        success: true,
        data: employees,
        total: employees.length,
        pagination: { count: employees.length } as PaginationInfo,
        currentPage: page,
        pageSize: pageSize
      };
    } catch (error: any) {
      console.error('Error fetching employees by page:', error);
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

// Export a singleton instance with lazy initialization
let _komboClient: KomboClient | null = null;

export const komboClient = (): KomboClient => {
  if (!_komboClient) {
    _komboClient = new KomboClient();
  }
  return _komboClient;
};
