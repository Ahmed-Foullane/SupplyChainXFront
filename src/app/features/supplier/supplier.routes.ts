import { Routes } from '@angular/router';
import { SupplierListComponent } from './components/supplier-list/supplier-list.component';
import { SupplierFormComponent } from './components/supplier-form/supplier-form.component';

export const SUPPLIER_ROUTES: Routes = [
  {
    path: '',
    component: SupplierListComponent
  },
  {
    path: 'create',
    component: SupplierFormComponent
  },
  {
    path: 'edit/:id',
    component: SupplierFormComponent
  }
];
