import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BlogService } from '../../../core/services/blog.service';
import { BlogPostListDto } from '../../../models/Blog';
import { BlogCardComponent } from '../../../shared/components/blog-card/blog-card.component';
import { PageBreadcrumbComponent } from '../../../shared/components/page-breadcrumb/page-breadcrumb.component';

@Component({
    selector: 'app-blog-list',
    standalone: true,
    imports: [CommonModule, RouterModule, BlogCardComponent, PageBreadcrumbComponent],
    templateUrl: './blog-list.component.html',
    styleUrl: './blog-list.component.css'
})
export class BlogListComponent implements OnInit {
    private blogService = inject(BlogService);

    posts = signal<BlogPostListDto[]>([]);
    loading = signal(true);

    ngOnInit(): void {
        this.loadPosts();
    }

    loadPosts(): void {
        this.blogService.getAllPosts().subscribe({
            next: (data) => {
                this.posts.set(data);
                this.loading.set(false);
            },
            error: (err) => {
                console.error('Error loading posts:', err);
                this.loading.set(false);
            }
        });
    }
}
