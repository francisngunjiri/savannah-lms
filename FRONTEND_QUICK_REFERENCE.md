# React Frontend - Quick Reference Guide

## Getting Started

### 1. Install Dependencies
```bash
npm install
# or
yarn install
```

### 2. Run Development Server
```bash
npm run dev
```
Frontend will be available at `http://localhost:5173`

### 3. Test Login
- Email: `teacher@savannah.test`
- Password: `password`

---

## File Quick Reference

### Foundation (3 files - Start here!)

| File | Purpose | Key Exports |
|------|---------|-------------|
| `types/index.ts` | All TypeScript interfaces | 20+ type definitions |
| `lib/api.ts` | HTTP client + Sanctum auth | `apiService` singleton |
| `hooks/useAuth.tsx` | Auth context + hook | `AuthProvider`, `useAuth()` |

### Pages (7 pages - One per feature module)

| Page | Route | Roles | Key Features |
|------|-------|-------|--------------|
| LoginPage | `/login` | Public | Email/password auth, pre-filled test creds |
| DashboardPage | `/dashboard` | All | Multi-role hub, sidebar nav, stats cards |
| AssessmentsPage | `/assessments` | Teacher, Admin | CRUD operations, form modal, grid view |
| QuizzesPage | `/quizzes` | All | AI generation, PDF upload, quiz cards |
| FinancePage | `/finance` | Guardian, Admin | Payment initiation, transaction history, fees table |
| AttendancePage | `/attendance` | All | Mark attendance, stats, history table |
| AdminDashboardPage | `/admin` | Admin | System monitoring, sync queue, API logs |

### Infrastructure (2 files)

| File | Purpose | Usage |
|------|---------|-------|
| `components/ProtectedRoute.tsx` | Route guard | Wrap routes requiring auth/roles |
| `app.tsx` | React Router setup | Main app entry point |

---

## Common Tasks

### Add a New Page

1. **Create the page file** in `pages/`
```typescript
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import apiService from '@/lib/api';

export const MyNewPage: React.FC = () => {
  const { user } = useAuth();
  // component code
};
```

2. **Add route** in `app.tsx`
```typescript
<Route
  path="/my-page"
  element={
    <ProtectedRoute requiredRoles={['teacher']}>
      <MyNewPage />
    </ProtectedRoute>
  }
/>
```

3. **Add navigation** in `DashboardPage.tsx` sidebar menu

### Call an API Endpoint

```typescript
import apiService from '@/lib/api';

// In component
const [data, setData] = useState([]);
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  const loadData = async () => {
    try {
      const result = await apiService.getAssessments();
      setData(result || []);
    } catch (err) {
      console.error('Failed to load:', err);
    } finally {
      setIsLoading(false);
    }
  };
  
  loadData();
}, []);
```

### Use Authentication

```typescript
import { useAuth } from '@/hooks/useAuth';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();
  
  if (!isAuthenticated) return <p>Not logged in</p>;
  
  return <p>Welcome, {user?.name}!</p>;
}
```

### Display Loading State

```typescript
{isLoading ? (
  <div className="flex justify-center py-12">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
) : (
  /* content */
)}
```

### Show Error Message

```typescript
{error && (
  <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 flex gap-3">
    <AlertCircle className="w-5 h-5 flex-shrink-0" />
    {error}
  </div>
)}
```

---

## Data Types Quick Reference

### User
```typescript
{
  id: number;
  name: string;
  email: string;
  role: 'teacher' | 'guardian' | 'student' | 'admin';
}
```

### Assessment (Academic Module)
```typescript
{
  id: number;
  class_id: number;
  title: string;
  description: string;
  questions: any[];
}
```

### PaymentTransaction (Finance Module)
```typescript
{
  id: number;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
  mpesa_ref?: string;
  created_at: string;
}
```

### AttendanceRecord
```typescript
{
  id: number;
  student_id: number;
  class_id: number;
  date: string;
  status: 'present' | 'absent' | 'late';
  guardian_notified: boolean;
}
```

See `types/index.ts` for all 20+ type definitions.

---

## API Endpoints Summary

### Authentication
- `POST /api/auth/login` → `apiService.login(credentials)`
- `POST /api/auth/logout` → `apiService.logout()`
- `POST /api/auth/register` → `apiService.register(data)`

### Academic
- `GET /api/assessments` → `apiService.getAssessments()`
- `POST /api/assessments` → `apiService.createAssessment(data)`
- `PUT /api/assessments/:id` → `apiService.updateAssessment(id, data)`
- `DELETE /api/assessments/:id` → `apiService.deleteAssessment(id)`

### AI Quiz
- `POST /api/quizzes/generate` → `apiService.generateQuiz(data)` (with PDF)
- `GET /api/quizzes` → `apiService.getQuizzes()`
- `POST /api/quizzes/:id/submit` → `apiService.submitQuizResponse(id, data)`

### Finance
- `POST /api/payments/initiate` → `apiService.initiatePayment(data)`
- `GET /api/payments/transactions` → `apiService.getPaymentTransactions()`
- `GET /api/fees/outstanding/:id` → `apiService.getOutstandingFees(id)`

### Attendance
- `POST /api/attendance/mark` → `apiService.markAttendance(data)`
- `GET /api/attendance/:id` → `apiService.getStudentAttendance(id)`

### Admin
- `GET /api/stats/school/:id` → `apiService.getSchoolStats(id)`
- `GET /api/logs/slow` → `apiService.getSlowApiLogs()`
- `GET /api/sync/queue` → `apiService.getSyncQueueStatus()`

See `lib/api.ts` for implementation details.

---

## Styling with TailwindCSS

### Common Patterns

**Button**
```typescript
<button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition">
  Click me
</button>
```

**Card**
```typescript
<div className="bg-white rounded-lg shadow-lg p-6">
  Content
</div>
```

**Grid Layout**
```typescript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* items */}
</div>
```

**Status Badge**
```typescript
<span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
  Active
</span>
```

**Icon + Text**
```typescript
<button className="flex items-center gap-2">
  <Send className="w-5 h-5" />
  Send
</button>
```

See pages for more examples.

---

## Debugging Tips

### Check Authentication Status
```typescript
// In browser console
localStorage.getItem('authToken')
```

### View API Requests
1. Open DevTools → Network tab
2. Look for requests to `/api/`
3. Check Authorization header has bearer token

### Debug React Components
```typescript
// Add to component
useEffect(() => {
  console.log('Component mounted', { user, data });
  return () => console.log('Component unmounted');
}, [user, data]);
```

### Check TypeScript Errors
```bash
npm run build  # Shows all TS errors before runtime
```

---

## Performance Tips

1. **Use useCallback** for functions in useEffect dependencies
   ```typescript
   const loadData = useCallback(async () => { ... }, []);
   ```

2. **Lazy load pages** with React.lazy()
   ```typescript
   const MyPage = lazy(() => import('./pages/MyPage'));
   ```

3. **Memoize components** that receive same props
   ```typescript
   const MyComponent = React.memo(({ prop1, prop2 }) => { ... });
   ```

4. **Avoid inline arrow functions** in render
   ```typescript
   // Bad: onClick={() => handleClick()} creates new function every render
   // Good: onClick={() => handleClick()} wrapped in useCallback
   ```

---

## Common Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| "Cannot find module '@/...'" | Import path alias issue | Check `tsconfig.json` paths |
| "useEffect has missing dependency" | Hook dependency array incomplete | Add missing vars to array |
| "Property doesn't exist on type" | TypeScript type mismatch | Check types/index.ts |
| "No Authorization header" | Token not loaded | Check localStorage has authToken |
| "404 - endpoint not found" | API endpoint undefined | Check backend routes/api.php |
| "CORS error" | Frontend/backend origin mismatch | Configure CORS on backend |

---

## Next Steps

1. **Test** all pages with your backend
2. **Configure** `.env` with production API URL
3. **Add** form validation library (react-hook-form)
4. **Implement** toast notifications (react-hot-toast)
5. **Setup** error boundary component
6. **Configure** CI/CD pipeline for deployment

---

## Resources

- [React Docs](https://react.dev)
- [React Router](https://reactrouter.com)
- [TypeScript Docs](https://www.typescriptlang.org/docs)
- [TailwindCSS](https://tailwindcss.com)
- [Lucide Icons](https://lucide.dev)
- [Axios](https://axios-http.com)

---

## Support

For issues or questions:
1. Check the error message in console
2. Review the relevant page file
3. Verify API endpoint exists in backend
4. Check localStorage for authToken
5. Review types/index.ts for type definitions

---

**Happy coding! 🚀**
