import {Component, computed, OnInit, signal} from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit{
  heitht = signal(100);
  width = signal(100);
  area = computed(()=> this.width() * this.heitht());


  ngOnInit(): void {
  }
  increase() {
        this.heitht.set(this.heitht()+ 10);
    }
}
