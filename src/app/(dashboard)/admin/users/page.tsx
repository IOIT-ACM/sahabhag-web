'use client'

import { useState, useEffect, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/shared/spinner'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'
import { getUsers, toggleUserActive } from '@/app/actions/user'
import {
  Search,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  UserX,
  UserCheck,
  Users,
  Shield,
  Building2,
  User,
} from 'lucide-react'
import type { SerializedUser, UserRole } from '@/types/database'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<SerializedUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<string>('all')
  const [activeFilter, setActiveFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = 15

  // Deactivate dialog
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<SerializedUser | null>(null)

  const [refreshKey, setRefreshKey] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true)
        const result = await getUsers({
          role: role === 'all' ? undefined : role,
          search: searchTerm || undefined,
          isActive: activeFilter === 'all' ? undefined : activeFilter === 'true',
          page,
          limit,
        })

        if (result.success && result.data) {
          setUsers(result.data.users)
          setTotal(result.data.total)
        } else {
          toast.error(result.error || 'Failed to load users')
        }
      } catch {
        toast.error('Failed to load users')
      } finally {
        setIsLoading(false)
      }
    }
    fetchUsers()
  }, [page, role, activeFilter, limit, searchTerm, refreshKey])

  const handleSearch = () => {
    setPage(1)
    setSearchTerm(search)
  }

  const handleToggleActive = (user: SerializedUser) => {
    setSelectedUser(user)
    setDialogOpen(true)
  }

  const confirmToggle = async () => {
    if (!selectedUser) return

    startTransition(async () => {
      const result = await toggleUserActive(selectedUser._id, !selectedUser.isActive)
      if (result.success) {
        toast.success(
          selectedUser.isActive ? 'User deactivated' : 'User activated'
        )
        setDialogOpen(false)
        setRefreshKey((k) => k + 1)
      } else {
        toast.error(result.error || 'Failed to update user')
      }
    })
  }

  const getRoleIcon = (userRole: UserRole) => {
    switch (userRole) {
      case 'ADMIN':
        return <Shield className="h-4 w-4" />
      case 'VOLUNTEER':
        return <User className="h-4 w-4" />
      case 'INSTITUTE':
        return <Building2 className="h-4 w-4" />
    }
  }

  const getRoleBadge = (userRole: UserRole) => {
    switch (userRole) {
      case 'ADMIN':
        return <Badge className="bg-purple-100 text-purple-800">Admin</Badge>
      case 'VOLUNTEER':
        return <Badge className="bg-blue-100 text-blue-800">Volunteer</Badge>
      case 'INSTITUTE':
        return <Badge className="bg-green-100 text-green-800">Institute</Badge>
    }
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">User Management</h1>
        <p className="text-muted-foreground mt-1">
          View and manage all user accounts
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Search & Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-9"
              />
            </div>

            <Select value={role} onValueChange={setRole}>
              <SelectTrigger>
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="VOLUNTEER">Volunteer</SelectItem>
                <SelectItem value="INSTITUTE">Institute</SelectItem>
              </SelectContent>
            </Select>

            <Select value={activeFilter} onValueChange={setActiveFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="true">Active</SelectItem>
                <SelectItem value="false">Deactivated</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={handleSearch}>Search</Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card>
        <CardHeader>
          <CardDescription>
            Showing {users.length} of {total} users
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner size="lg" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No users found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {users.map((user) => (
                <div
                  key={user._id}
                  className={`flex items-center justify-between p-4 border rounded-lg transition-colors ${
                    !user.isActive ? 'opacity-60 bg-muted/30' : 'hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      {getRoleIcon(user.role)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{user.email}</span>
                        {getRoleBadge(user.role)}
                        {!user.isActive && (
                          <Badge variant="destructive">Deactivated</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Joined {formatDate(user.createdAt)}
                      </p>
                    </div>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" disabled={isPending}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {user.isActive ? (
                        <DropdownMenuItem
                          onClick={() => handleToggleActive(user)}
                          className="text-destructive"
                        >
                          <UserX className="mr-2 h-4 w-4" />
                          Deactivate User
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={() => handleToggleActive(user)}>
                          <UserCheck className="mr-2 h-4 w-4" />
                          Activate User
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedUser?.isActive ? 'Deactivate User' : 'Activate User'}
            </DialogTitle>
            <DialogDescription>
              {selectedUser?.isActive
                ? `Are you sure you want to deactivate ${selectedUser?.email}? They will no longer be able to log in.`
                : `Are you sure you want to activate ${selectedUser?.email}? They will be able to log in again.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant={selectedUser?.isActive ? 'destructive' : 'default'}
              onClick={confirmToggle}
              disabled={isPending}
            >
              {isPending ? (
                <Spinner size="sm" className="mr-2" />
              ) : selectedUser?.isActive ? (
                'Deactivate'
              ) : (
                'Activate'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
