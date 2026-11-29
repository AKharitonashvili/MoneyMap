import { Component, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';

@Component({
  selector: 'app-home',
  imports: [IonContent],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  readonly sampleSelected = signal(false);
}
