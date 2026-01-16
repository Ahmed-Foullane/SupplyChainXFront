export interface SupplierRequest {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address?: string;
}

export interface SupplierResponse {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address?: string;
}
