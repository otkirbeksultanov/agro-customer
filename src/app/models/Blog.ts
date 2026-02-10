export enum BlogStatus {
    DRAFT = 'DRAFT',
    ACTIVE = 'ACTIVE',
    ARCHIVED = 'ARCHIVED'
}

export interface BlogPostListDto {
    id: number;
    title: string;
    description: string;
    mainImageUrl: string;
    authorName: string;
    status: BlogStatus;
    tags: string[];
    createdAt: string;
}

export interface BlogPostDto {
    id: number;
    title: string;
    content: string;
    mainImageUrl: string;
    authorId: string;
    authorName: string;
    status: BlogStatus;
    tags: string[];
    createdAt: string;
    updatedAt: string;
}

export interface BlogCommentDto {
    id: number;
    content: string;
    authorName: string;
    authorAvatar: string | null;
    guestEmail: string | null;
    isGuest: boolean;
    createdAt: string;
    parentId?: number;
}

export interface CommentRequest {
    content: string;
    guestName?: string;
    guestEmail?: string;
    parentId?: number;
}
