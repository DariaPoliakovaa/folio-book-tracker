import { httpGet } from '../../../shared/api/httpClient';
import type {
  AuthorDetails,
  Book,
  BookDetails,
  BookSearchParams,
  BookSearchResult,
} from '../model/types';

const BASE_URL = 'https://openlibrary.org';
const COVERS_URL = 'https://covers.openlibrary.org';


interface OpenLibrarySearchDoc {
  key: string;
  title: string;
  author_name?: string[];
  author_key?: string[];
  first_publish_year?: number;
  cover_i?: number;
  subject?: string[];
  ratings_average?: number;
  edition_count?: number;
}

interface OpenLibrarySearchResponse {
  numFound: number;
  docs: OpenLibrarySearchDoc[];
}

interface OpenLibraryWorkResponse {
  key: string;
  title: string;
  description?: string | { value: string };
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
  authors?: Array<{ author?: { key: string } }>;
}

interface OpenLibraryAuthorResponse {
  key: string;
  name: string;
  bio?: string | { value: string };
  birth_date?: string;
  death_date?: string;
  photos?: number[];
}


function extractId(key: string): string {
  return key.split('/').pop() ?? key;
}

function normalizeText(field?: string | { value: string }, fallback = ''): string {
  if (!field) return fallback;
  return typeof field === 'string' ? field : field.value;
}

function mapDocToBook(doc: OpenLibrarySearchDoc): Book {
  return {
    id: extractId(doc.key),
    title: doc.title,
    authors: doc.author_name?.length ? doc.author_name : ['Unknown Author'],
    authorKey: doc.author_key?.[0],
    firstPublishYear: doc.first_publish_year,
    coverUrl: doc.cover_i ? `${COVERS_URL}/b/id/${doc.cover_i}-M.jpg` : undefined,
    subjects: doc.subject?.slice(0, 4) ?? [],
    ratingAverage: doc.ratings_average ? Number(doc.ratings_average.toFixed(1)) : undefined,
    editionCount: doc.edition_count ?? 1,
  };
}


export const bookRepository = {
  async searchBooks(params: BookSearchParams, signal?: AbortSignal): Promise<BookSearchResult> {
    const url = new URL(`${BASE_URL}/search.json`);

    const trimmedQuery = params.query.trim();
    if (trimmedQuery) {
      url.searchParams.set('q', trimmedQuery);
    } else if (params.subject && params.subject !== 'all') {
      url.searchParams.set('subject', params.subject);
    } else {
      url.searchParams.set('q', 'design architecture literature');
    }

    if (trimmedQuery && params.subject && params.subject !== 'all') {
      url.searchParams.set('subject', params.subject);
    }

    if (params.sort !== 'relevance') {
      url.searchParams.set('sort', params.sort);
    }

    url.searchParams.set('page', String(params.page));
    url.searchParams.set('limit', String(params.limit));
    url.searchParams.set(
      'fields',
      'key,title,author_name,author_key,first_publish_year,cover_i,subject,ratings_average,edition_count'
    );

    const data = await httpGet<OpenLibrarySearchResponse>(url.toString(), signal);
    const totalPages = Math.max(1, Math.ceil(Math.min(data.numFound, 500) / params.limit));

    return {
      items: data.docs.map(mapDocToBook),
      total: data.numFound,
      page: params.page,
      totalPages,
    };
  },

  async getBookDetails(workId: string, signal?: AbortSignal): Promise<BookDetails> {
    const data = await httpGet<OpenLibraryWorkResponse>(
      `${BASE_URL}/works/${workId}.json`,
      signal
    );

    const validCover = data.covers?.find((id) => id > 0);
    const rawAuthorKey = data.authors?.[0]?.author?.key;

    return {
      id: extractId(data.key),
      title: data.title,
      description: normalizeText(
        data.description,
        'No editorial synopsis is available for this edition yet.'
      ),
      coverUrl: validCover ? `${COVERS_URL}/b/id/${validCover}-L.jpg` : undefined,
      subjects: data.subjects?.slice(0, 8) ?? [],
      firstPublishDate: data.first_publish_date,
      authorKey: rawAuthorKey ? extractId(rawAuthorKey) : undefined,
    };
  },

  async getAuthorDetails(authorId: string, signal?: AbortSignal): Promise<AuthorDetails> {
    const data = await httpGet<OpenLibraryAuthorResponse>(
      `${BASE_URL}/authors/${authorId}.json`,
      signal
    );

    const validPhoto = data.photos?.find((id) => id > 0);

    return {
      id: extractId(data.key),
      name: data.name,
      bio: normalizeText(data.bio, 'No biographical notes available for this author.'),
      birthDate: data.birth_date,
      deathDate: data.death_date,
      photoUrl: validPhoto ? `${COVERS_URL}/a/id/${validPhoto}-M.jpg` : undefined,
      topSubjects: [],
    };
  },

  async getBooksByAuthor(authorName: string, signal?: AbortSignal): Promise<Book[]> {
    const url = new URL(`${BASE_URL}/search.json`);
    url.searchParams.set('author', authorName);
    url.searchParams.set('limit', '4');
    url.searchParams.set(
      'fields',
      'key,title,author_name,author_key,first_publish_year,cover_i,subject,ratings_average,edition_count'
    );

    const data = await httpGet<OpenLibrarySearchResponse>(url.toString(), signal);
    return data.docs.map(mapDocToBook);
  },
};