import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PipelinePage } from '../pages/pipeline';

@Component({
  selector: 'app-root',
  imports: [PipelinePage],
  template: '<app-pipeline-page />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
