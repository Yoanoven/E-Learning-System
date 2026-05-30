import { useListForumTopics, getListForumTopicsQueryKey } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

export default function ForumTopics() {
  const { data: topics, isLoading } = useListForumTopics({}, {
    query: { queryKey: getListForumTopicsQueryKey({}) }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Forum Diskusi</h2>
        <Button>Buat Topik Baru</Button>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          <div>Loading...</div>
        ) : topics?.length === 0 || !topics ? (
          <div className="text-center py-10 border rounded-md text-muted-foreground">Tidak ada topik diskusi.</div>
        ) : (
          topics.map(t => (
            <Card key={t.id} className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardHeader className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">{t.judul}</CardTitle>
                    <CardDescription className="mt-1">
                      {t.mapel_nama} • Oleh {t.user_nama} ({t.user_role}) • {new Date(t.created_at || '').toLocaleDateString('id-ID')}
                    </CardDescription>
                  </div>
                  <div className="flex items-center text-muted-foreground bg-muted px-3 py-1 rounded-full text-sm">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    {t.reply_count || 0} Balasan
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
