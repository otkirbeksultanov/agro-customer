import { Component, OnInit, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BlogService } from '../../../core/services/blog.service';
import { BlogPostDto, BlogCommentDto } from '../../../models/Blog';
import { PageBreadcrumbComponent } from '../../../shared/components/page-breadcrumb/page-breadcrumb.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-blog-detail',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule, PageBreadcrumbComponent],
    templateUrl: './blog-detail.component.html',
    styleUrl: './blog-detail.component.css'
})
export class BlogDetailComponent implements OnInit {
    private blogService = inject(BlogService);
    private route = inject(ActivatedRoute);
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);

    post = signal<BlogPostDto | null>(null);
    comments = signal<BlogCommentDto[]>([]);
    loading = signal(true);
    submittingComment = signal(false);
    isAuthenticated = signal(false);
    activeReplyId = signal<number | null>(null);

    rootComments = computed(() =>
        this.comments()
            .filter(c => !c.parentId)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    );

    getReplies(parentId: number) {
        return this.comments()
            .filter(c => Number(c.parentId) === Number(parentId))
            .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }

    commentForm = this.fb.group({
        content: ['', [Validators.required, Validators.minLength(3)]],
        guestName: [''],
        guestEmail: ['']
    });

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        this.checkAuth();
        if (id) {
            this.loadPost(Number(id));
            this.loadComments(Number(id));
        }
    }

    async checkAuth() {
        const auth = await this.authService.isAuthenticated();
        this.isAuthenticated.set(auth);

        this.updateFormValidators(auth);
    }

    private updateFormValidators(auth: boolean) {
        if (!auth) {
            this.commentForm.get('guestName')?.setValidators([Validators.required]);
            this.commentForm.get('guestEmail')?.setValidators([Validators.required, Validators.email]);
        } else {
            this.commentForm.get('guestName')?.clearValidators();
            this.commentForm.get('guestEmail')?.clearValidators();
        }
        this.commentForm.get('guestName')?.updateValueAndValidity();
        this.commentForm.get('guestEmail')?.updateValueAndValidity();
    }

    loadPost(id: number): void {
        this.blogService.getPostById(id).subscribe({
            next: (data) => {
                this.post.set(data);
                this.loading.set(false);
            },
            error: (err) => {
                console.error('Error loading post:', err);
                this.loading.set(false);
            }
        });
    }

    loadComments(postId: number): void {
        this.blogService.getComments(postId).subscribe({
            next: (data) => this.comments.set(data),
            error: (err) => console.error('Error loading comments:', err)
        });
    }

    setReply(commentId: number) {
        if (this.activeReplyId() === commentId) {
            this.activeReplyId.set(null);
        } else {
            this.activeReplyId.set(commentId);
            this.commentForm.reset({ content: '', guestName: '', guestEmail: '' });
            this.updateFormValidators(this.isAuthenticated());
        }
    }

    async submitComment(parentId?: number) {
        if (this.commentForm.invalid) return;

        const id = this.post()?.id;
        if (!id) return;

        this.submittingComment.set(true);
        const request = { ...this.commentForm.value } as any;

        if (parentId) {
            request.parentId = parentId;
        }

        if (this.isAuthenticated()) {
            try {
                const profile = await this.authService.getUserProfile();
                request.guestName = profile.firstName + ' ' + profile.lastName;
                request.guestEmail = profile.email;
            } catch (e) {
                console.error('Error fetching profile', e);
            }
        }

        this.blogService.addComment(id, request).subscribe({
            next: (newComment) => {
                this.comments.update(prev => [newComment, ...prev]);
                this.commentForm.reset({ content: '', guestName: '', guestEmail: '' });
                this.submittingComment.set(false);
                this.activeReplyId.set(null);
            },
            error: (err) => {
                console.error('Error adding comment:', err);
                this.submittingComment.set(false);
            }
        });
    }

    getCommentWord(count: number): string {
        const lastDigit = count % 10;
        const lastTwoDigits = count % 100;
        if (lastTwoDigits >= 11 && lastTwoDigits <= 19) return 'комментариев';
        if (lastDigit === 1) return 'комментарий';
        if (lastDigit >= 2 && lastDigit <= 4) return 'комментария';
        return 'комментариев';
    }
}
