import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BlogPostListDto } from '../../../models/Blog';

@Component({
    selector: 'app-blog-card',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './blog-card.component.html',
    styleUrl: './blog-card.component.css'
})
export class BlogCardComponent {
    @Input() post!: BlogPostListDto;
}
