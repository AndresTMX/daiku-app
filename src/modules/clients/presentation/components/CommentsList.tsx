import { Chip } from '@heroui/react'
import { PersonAvatar } from '../../../../shared/components/PersonAvatar'
import { formatDateTime } from '../../../../shared/utils/formatDateTime'
import type { ClientComment, CommentCategory } from '../../domain/client'

interface CommentsListProps {
  comments: ClientComment[]
  categories: CommentCategory[]
  /** Nombre de quien escribió el comentario; `userId` es `null` si esa cuenta ya no existe. */
  authorName: (userId: string | null) => string
}

export function CommentsList({ comments, categories, authorName }: CommentsListProps) {
  if (comments.length === 0) return <p className="text-muted">Aún no hay comentarios.</p>
  const nameOf = (code: string) => categories.find((category) => category.code === code)?.name ?? code
  return (
    <ul className="flex flex-col gap-3">
      {comments.map((comment) => {
        const author = authorName(comment.createdBy)
        return (
          <li key={comment.id} className="flex flex-col gap-3 rounded-xl border border-separator p-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <PersonAvatar name={author} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium" data-testid="comment-author">{author}</span>
                <time className="text-xs text-muted" dateTime={comment.createdAt}>{formatDateTime(comment.createdAt)}</time>
              </div>
              <Chip size="sm" variant="secondary">{nameOf(comment.category)}</Chip>
            </div>
            <p className="whitespace-pre-wrap">{comment.body}</p>
          </li>
        )
      })}
    </ul>
  )
}
