import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SupplierService } from '../../service/supplier.service';
import { SupplierRequest } from '../../../../model/supplier.model';

@Component({
  selector: 'app-supplier-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container mx-auto p-6">
      <div class="max-w-2xl mx-auto bg-white shadow-md rounded-lg overflow-hidden p-6">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">{{ isEditMode ? 'Edit' : 'Add' }} Supplier</h2>
        
        <form [formGroup]="supplierForm" (ngSubmit)="onSubmit()">
          <div class="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label class="block text-gray-700 text-sm font-bold mb-2" for="firstName">First Name</label>
              <input type="text" id="firstName" formControlName="firstName" 
                     class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                     [ngClass]="{'border-red-500': submitted && f['firstName'].errors}">
              <div *ngIf="submitted && f['firstName'].errors" class="text-red-500 text-xs italic">
                First Name is required
              </div>
            </div>
            <div>
              <label class="block text-gray-700 text-sm font-bold mb-2" for="lastName">Last Name</label>
              <input type="text" id="lastName" formControlName="lastName" 
                     class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      [ngClass]="{'border-red-500': submitted && f['lastName'].errors}">
                <div *ngIf="submitted && f['lastName'].errors" class="text-red-500 text-xs italic">
                Last Name is required
              </div>
            </div>
          </div>

          <div class="mb-4">
            <label class="block text-gray-700 text-sm font-bold mb-2" for="email">Email</label>
            <input type="email" id="email" formControlName="email" 
                   class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                   [ngClass]="{'border-red-500': submitted && f['email'].errors}">
             <div *ngIf="submitted && f['email'].errors" class="text-red-500 text-xs italic">
                Valid Email is required
              </div>
          </div>

          <div class="mb-4">
            <label class="block text-gray-700 text-sm font-bold mb-2" for="phone">Phone</label>
            <input type="text" id="phone" formControlName="phone" 
                   class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                   [ngClass]="{'border-red-500': submitted && f['phone'].errors}">
             <div *ngIf="submitted && f['phone'].errors" class="text-red-500 text-xs italic">
                Phone is required
              </div>
          </div>

           <div class="mb-6">
            <label class="block text-gray-700 text-sm font-bold mb-2" for="address">Address</label>
            <textarea id="address" formControlName="address" rows="3"
                   class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"></textarea>
          </div>

          <div class="flex items-center justify-end gap-2">
            <a routerLink="/supplier" class="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
              Cancel
            </a>
            <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
              {{ isEditMode ? 'Update' : 'Create' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class SupplierFormComponent implements OnInit {
  supplierForm: FormGroup;
  isEditMode = false;
  supplierId?: number;
  submitted = false;

  constructor(
    private fb: FormBuilder,
    private supplierService: SupplierService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.supplierForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      address: ['']
    });
  }

  get f() { return this.supplierForm.controls; }

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEditMode = true;
      this.supplierId = +id;
      this.supplierService.getById(this.supplierId).subscribe(supplier => {
        this.supplierForm.patchValue(supplier);
      });
    }
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.supplierForm.invalid) {
        return;
    }

    const supplierData: SupplierRequest = this.supplierForm.value;

    const request$ = this.isEditMode && this.supplierId
      ? this.supplierService.update(this.supplierId, supplierData)
      : this.supplierService.create(supplierData);

    request$.subscribe({
      next: () => {
        this.router.navigate(['/supplier']);
      },
      error: (err) => console.error('Error saving supplier', err)
    });
  }
}
