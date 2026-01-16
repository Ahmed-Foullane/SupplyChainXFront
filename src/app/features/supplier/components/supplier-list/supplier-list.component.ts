import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SupplierService } from '../../service/supplier.service';
import { SupplierResponse } from '../../../../model/supplier.model';
import { AuthService } from '../../../auth/services/auth.service';
import { Observable, BehaviorSubject, map, of } from 'rxjs'; // Import necessary RxJS operators

@Component({
  selector: 'app-supplier-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container mx-auto p-6">
      <div class="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h2 class="text-2xl font-bold text-gray-800">Suppliers</h2>
        
        <div class="flex gap-2 w-full md:w-auto" *ngIf="canSearch">
           <input type="text" [(ngModel)]="searchFirstName" placeholder="First Name" class="border rounded px-3 py-2 text-sm w-full md:w-32">
           <input type="text" [(ngModel)]="searchLastName" placeholder="Last Name" class="border rounded px-3 py-2 text-sm w-full md:w-32">
           <button (click)="onSearch()" class="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded text-sm">
             Search
           </button>
           <button (click)="clearSearch()" class="bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-2 px-4 rounded text-sm">
             Clear
           </button>
        </div>

        <a *ngIf="canCreate" routerLink="create" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
          Add Supplier
        </a>
      </div>

      <div class="bg-white shadow-md rounded-lg overflow-hidden">
        <table class="min-w-full leading-normal">
          <thead>
            <tr>
              <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Name
              </th>
              <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Email
              </th>
              <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Phone
              </th>
               <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Address
              </th>
              <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" *ngIf="canEdit || canDelete">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let supplier of suppliers$ | async">
              <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                <p class="text-gray-900 whitespace-no-wrap">{{ supplier.firstName }} {{ supplier.lastName }}</p>
              </td>
              <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                <p class="text-gray-900 whitespace-no-wrap">{{ supplier.email }}</p>
              </td>
              <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                <p class="text-gray-900 whitespace-no-wrap">{{ supplier.phone }}</p>
              </td>
               <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                <p class="text-gray-900 whitespace-no-wrap">{{ supplier.address }}</p>
              </td>
              <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm" *ngIf="canEdit || canDelete">
                <div class="flex gap-2">
                  <a *ngIf="canEdit" [routerLink]="['edit', supplier.id]" class="text-blue-600 hover:text-blue-900 cursor-pointer">Edit</a>
                  <button *ngIf="canDelete" (click)="deleteSupplier(supplier.id)" class="text-red-600 hover:text-red-900 cursor-pointer">Delete</button>
                </div>
              </td>
            </tr>
            <tr *ngIf="(suppliers$ | async)?.length === 0">
                 <td colspan="5" class="px-5 py-5 border-b border-gray-200 bg-white text-sm text-center text-gray-500">
                    No suppliers found.
                 </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class SupplierListComponent implements OnInit {
  suppliers$!: Observable<SupplierResponse[]>;
  searchFirstName: string = '';
  searchLastName: string = '';

  constructor(
    private supplierService: SupplierService, 
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadSuppliers();
  }

  loadSuppliers(): void {
    this.suppliers$ = this.supplierService.getAll();
  }

  onSearch(): void {
    if (this.searchFirstName && this.searchLastName) {
        // Search endpoint returns a single SupplierResponse, but list expects array.
        // Wrapping it in an array for display.
        this.suppliers$ = this.supplierService.search(this.searchFirstName, this.searchLastName).pipe(
            map(supplier => supplier ? [supplier] : [])
        );
    } else {
        alert('Please enter both First Name and Last Name');
    }
  }

  clearSearch(): void {
      this.searchFirstName = '';
      this.searchLastName = '';
      this.loadSuppliers();
  }

  deleteSupplier(id: number): void {
    if (confirm('Are you sure you want to delete this supplier?')) {
      this.supplierService.delete(id).subscribe({
        next: () => {
            this.loadSuppliers(); // Reload list after delete
        },
        error: (err) => console.error('Error deleting supplier', err)
      });
    }
  }

  get canCreate(): boolean {
    return this.authService.hasRole('GESTIONNAIRE_APPROVISIONNEMENT');
  }

  get canEdit(): boolean {
    return this.authService.hasRole('GESTIONNAIRE_APPROVISIONNEMENT');
  }

  get canDelete(): boolean {
    return this.authService.hasRole('GESTIONNAIRE_APPROVISIONNEMENT');
  }

  get canSearch(): boolean {
    return this.authService.hasRole('RESPONSABLE_ACHATS');
  }
}
