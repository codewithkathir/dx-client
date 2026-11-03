import { NewClaimContent } from '@/features/expenses/components/mobile/NewClaimContent';
import type { ClaimDefaults } from '@/types/expense.types';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const positiveInt = (v: string | string[] | undefined): number | undefined => {
  const n = typeof v === 'string' ? Number(v) : NaN;
  return Number.isInteger(n) && n > 0 ? n : undefined;
};

export default async function NewExpensePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const defaults: ClaimDefaults = {
    assetId: positiveInt(sp.assetId),
    categoryId: positiveInt(sp.categoryId),
    subCategoryId: positiveInt(sp.subCategoryId),
    subSubCategoryId: positiveInt(sp.subSubCategoryId),
  };
  return <NewClaimContent defaults={defaults} />;
}
