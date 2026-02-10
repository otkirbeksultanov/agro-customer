import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminApiService } from './admin-api.service';
import { BlogPostDto, BlogPostListDto, BlogCommentDto, CommentRequest } from '../../models/Blog';

@Injectable({
    providedIn: 'root'
})
export class BlogService {
    private readonly endpoint = 'blog';

    constructor(private apiService: AdminApiService) { }

    getAllPosts(): Observable<BlogPostListDto[]> {
        return this.apiService.get<BlogPostListDto[]>(this.endpoint);
    }

    getPostById(id: number): Observable<BlogPostDto> {
        return this.apiService.get<BlogPostDto>(`${this.endpoint}/${id}`);
    }

    getComments(postId: number): Observable<BlogCommentDto[]> {
        return this.apiService.get<BlogCommentDto[]>(`${this.endpoint}/${postId}/comments`);
    }

    addComment(postId: number, request: CommentRequest): Observable<BlogCommentDto> {
        return this.apiService.post<BlogCommentDto>(`${this.endpoint}/${postId}/comments`, request);
    }
}
