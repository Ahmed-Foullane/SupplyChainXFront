import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth/services/auth.service';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  username: string = 'User';
  stats = {
    totalOrders: 5,
    pendingShipments: 1,
    activeSuppliers: 1,
    inventoryItems: 14
  };

  constructor(private authService: AuthService) {}

  logout() {
    this.authService.logout();
  }
}
