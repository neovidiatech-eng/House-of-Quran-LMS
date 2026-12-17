import { BookFormValues, CoverFormValues } from '../../../../../lib/schemas/bookSchema';
import { BookItem } from '../../../../../types/book';
import {
  useCreateBook,
  useDeleteBook,
  useUpdateBook,
  useUpdateBookImage,
} from '../../../hooks/useBooks'; // عدّل المسار حسب مكان الفولدر
import { buildBookFormData, buildCoverFormData } from './helpers';

export function useBookMutations() {
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();
  const updateImage = useUpdateBookImage();
  const deleteBook = useDeleteBook();

  const isSaving =
    createBook.isPending || updateBook.isPending || updateImage.isPending;

  const save = async (values: BookFormValues|CoverFormValues, cover: File | null, book?: BookItem | null) => {
    if (!book) {
      const data=buildBookFormData(values as BookFormValues, cover, "add")

      await createBook.mutateAsync(data as FormData);
      return;
    }
    const updatedBook= buildBookFormData(values as BookFormValues,cover,"update")


    await updateBook.mutateAsync({ id: book.id, bookData: updatedBook });
    if (cover) {
      const coverData=buildCoverFormData({cover ,slug:book.slug} )
      await updateImage.mutateAsync({ id: book.id,imageData:coverData });
    }
  };

  const remove = (id: string) => deleteBook.mutateAsync(id);

  return { save, remove, isSaving };
}
