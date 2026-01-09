'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/shared/spinner'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'
import { getAuditLogs } from '@/app/actions/audit'
import { ChevronLeft, ChevronRight, FileText, Shield } from 'lucide-react'
import type { SerializedAuditLog } from '@/types/database'

const ACTION_LABELS: Record<string, string> = {
  CREATE_MATCH: 'Created Match',
  UPDATE_MATCH_STATUS: 'Updated Match Status',
  UPDATE_VACANCY_STATUS: 'Updated Vacancy Status',
  ACTIVATE_USER: 'Activated User',
  DEACTIVATE_USER: 'Deactivated User',
  ADMIN_UPDATE_VOLUNTEER: 'Updated Volunteer Profile',
  ADMIN_UPDATE_INSTITUTE: 'Updated Institute Profile',
  VERIFY_INSTITUTE: 'Verified Institute',
}

const TARGET_TYPE_COLORS: Record<string, string> = {
  USER: 'bg-purple-100 text-purple-800',
  VOLUNTEER: 'bg-blue-100 text-blue-800',
  INSTITUTE: 'bg-green-100 text-green-800',
  VACANCY: 'bg-orange-100 text-orange-800',
  MATCH: 'bg-pink-100 text-pink-800',
}

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<SerializedAuditLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [targetType, setTargetType] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = 20

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setIsLoading(true)
        const result = await getAuditLogs({
          targetType: targetType === 'all' ? undefined : targetType,
          page,
          limit,
        })

        if (result.success && result.data) {
          setLogs(result.data.logs)
          setTotal(result.data.total)
        } else {
          toast.error(result.error || 'Failed to load audit logs')
        }
      } catch {
        toast.error('Failed to load audit logs')
      } finally {
        setIsLoading(false)
      }
    }
    fetchLogs()
  }, [page, targetType, limit])

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Audit Trail</h1>
        <p className="text-muted-foreground mt-1">
          View all administrative actions and changes
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Select value={targetType} onValueChange={setTargetType}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="USER">User</SelectItem>
                <SelectItem value="VOLUNTEER">Volunteer</SelectItem>
                <SelectItem value="INSTITUTE">Institute</SelectItem>
                <SelectItem value="VACANCY">Vacancy</SelectItem>
                <SelectItem value="MATCH">Match</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card>
        <CardHeader>
          <CardDescription>
            Showing {logs.length} of {total} audit entries
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner size="lg" />
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No audit logs found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <div
                  key={log._id}
                  className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={TARGET_TYPE_COLORS[log.targetType] || 'bg-gray-100'}>
                          {log.targetType}
                        </Badge>
                        <span className="font-medium">
                          {ACTION_LABELS[log.action] || log.action}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Shield className="h-4 w-4" />
                        <span>{log.adminEmail || 'Unknown Admin'}</span>
                        <span>•</span>
                        <span>{formatDate(log.createdAt)}</span>
                      </div>
                      {(log.previousValue || log.newValue) && (
                        <div className="mt-2 text-xs bg-muted p-2 rounded font-mono overflow-x-auto">
                          {log.previousValue && (
                            <div className="text-red-600">
                              - {JSON.stringify(log.previousValue)}
                            </div>
                          )}
                          {log.newValue && (
                            <div className="text-green-600">
                              + {JSON.stringify(log.newValue)}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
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
    </div>
  )
}
