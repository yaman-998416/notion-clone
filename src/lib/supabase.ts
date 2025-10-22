import { createClient, RealtimeChannel, RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { Note } from "../modules/notes/note.entity";

export const supabase = createClient(
import.meta.env.VITE_SUPABASE_URL,
import.meta.env.VITE_SUPABASE_ANON_KEY
);

export const subscribe =(
    userId: string, 
    callback:(payload:RealtimePostgresChangesPayload<Note>)=>void
// 特定ユーザー（userId）のノートテーブルの変更をリアルタイムで監視し、何か変更が起こったら callback 関数を呼び出す」 payloadの中にイベントが起きたことが格納
)=>{
    return supabase
    .channel('notes-changes')
    .on<Note>('postgres_changes',
        {
        event: '*',
        schema:'public',
        table:'notes',
        filter:`user_id=eq.${userId}`,
    },
    callback)
    // on(callback)関数で{}の中身を引き出す.*は作成、削除、など全て
    .subscribe();
}

export const unsubscribe =(channel:RealtimeChannel)=>{
    supabase.removeChannel(channel);
    // subscribeで始めた監視をやめるとき.監視する必要ない時はこれを読んで監視ストぷ
}