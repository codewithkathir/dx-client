export const ADMIN_ROUTES = {
  DASHBOARD: '/admin/dashboard',
  EMPLOYEES: '/admin/employees',
  CATEGORIES: '/admin/categories',
  USERS: '/admin/users',
  EXPENSES: '/admin/expenses',
  EXPENSES_REVIEW: '/admin/expenses/review',
  PAYABLES: '/admin/payables',
  SUPPLIERS: '/admin/suppliers',
  RECEIVABLES: '/admin/receivables',
  CUSTOMERS: '/admin/customers',
  PRODUCTS: '/admin/products',
  ASSETS: '/admin/assets',
  VEHICLES: '/admin/vehicles',
  VEHICLE_DETAIL: (id: number) => `/admin/vehicles/${id}`,
  EMPLOYEE_ACCOUNTS: '/admin/employee-accounts',
  EMPLOYEE_ACCOUNT_DETAIL: (employeeId: number) => `/admin/employee-accounts/${employeeId}`,
  SETTINGS: '/admin/settings',
  LOGIN: '/admin/login',
  FORGOT_PASSWORD: '/admin/forgot-password',
  RESET_PASSWORD: '/admin/reset-password',
} as const;

export const USER_ROUTES = {
  HOME: '/app/home',
  EXPENSES: '/app/expenses',
  EXPENSE_NEW: '/app/expenses/new',
  /** New claim pre-filled for a vehicle (and a job, e.g. oil change). */
  EXPENSE_NEW_FOR_VEHICLE: (assetId: number, work?: { categoryId: number; subCategoryId: number; subSubCategoryId: number | null }) => {
    const q = new URLSearchParams({ assetId: String(assetId) });
    if (work) {
      q.set('categoryId', String(work.categoryId));
      q.set('subCategoryId', String(work.subCategoryId));
      if (work.subSubCategoryId) q.set('subSubCategoryId', String(work.subSubCategoryId));
    }
    return `/app/expenses/new?${q.toString()}`;
  },
  EXPENSE_DETAIL: (id: number) => `/app/expenses/${id}`,
  EXPENSE_EDIT: (id: number) => `/app/expenses/${id}/edit`,
  ASSETS: '/app/assets',
  MY_VEHICLE: (assignmentId: number) => `/app/assets/vehicles/${assignmentId}`,
  ACCOUNT: '/app/account',
  PROFILE: '/app/profile',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
} as const;

export const PUBLIC_ROUTES = [
  USER_ROUTES.LOGIN,
  USER_ROUTES.FORGOT_PASSWORD,
  USER_ROUTES.RESET_PASSWORD,
  ADMIN_ROUTES.LOGIN,
  ADMIN_ROUTES.FORGOT_PASSWORD,
  ADMIN_ROUTES.RESET_PASSWORD,
] as const;

export const ADMIN_PROTECTED_PREFIX = '/admin';
export const USER_PROTECTED_PREFIX = '/app';
