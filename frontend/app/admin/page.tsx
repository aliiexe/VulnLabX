export default function AdminPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-medium text-text-primary">Admin</h1>
      <p className="text-sm text-text-secondary">
        Use the API to create/update challenges: POST /api/v1/admin/challenge with a valid Clerk token.
      </p>
    </div>
  );
}
