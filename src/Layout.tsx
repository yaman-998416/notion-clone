import { Navigate,Outlet, useNavigate } from 'react-router-dom';
import SideBar from './components/SideBar';
import { SearchModal } from './components/SearchModal';
import { useCurrentUserStore } from './modules/auth/current_user.state';
import { useNoteStore } from './modules/notes/note.state';
import { useEffect, useState } from 'react';
import { noteRepository } from './modules/notes/note.repository';
import { Note } from './modules/notes/note.entity';
import { subscribe, unsubscribe } from './lib/supabase';

const Layout = () => {
  const navigate = useNavigate();
  // ページ遷移はnavigate
  const {currentUser}=useCurrentUserStore();
  const notestore=useNoteStore();
  const[isLoading,setisLoading] =useState(false);
  const[isShowModal,setIsShowModal]=useState(false);
  const[searchResult,setSearchResult]=useState<Note[]>([])

// 🔹 boolean のステートとは？
// ステート = 「コンポーネントの中で変化するデータ」のこと
// boolean = 「true（はい）／false（いいえ）」の値を持つデータ
// 上の例で行くと、show に最初falseが適用されている感じ

  useEffect(()=>{
    // useEffectは、「このコンポーネントが画面に表示されたときに実行する処理」
    fetchNotes();
    const channel = subscribeNote();
//     ノートテーブルの変更を監視するチャンネル（通信用トンネル）」を作っています。

// これによって、誰かがノートを追加・更新・削除すると、
// ブラウザに通知が届いてnotestoreを更新できます
    return ()=>{
      unsubscribe(channel!);
    };
    // このコンポーネントが画面から消える時に、Supabaseの監視を停止する
  },[]);

  const subscribeNote =()=>{
   if(currentUser ==null )return;
   return subscribe(currentUser!.id,(payload)=>{
    // Supabaseのリアルタイム機能では、データベースに変更（挿入・更新・削除）が起きるたびにpayload（変更内容）」が送られてくる
    if(payload.eventType ==="INSERT"|| payload.eventType ==='UPDATE'){
      // notestore.set([payload.new]);ここでは、payload.new（新しいデータ）を notestore に反映しています。つまり「ノート一覧を新しい内容で更新する」動きです。

      
    }else if (payload.eventType=== 'DELETE'){
    notestore.delete(payload.old.id!)
    // ここで payload.old.id! は、削除前のデータ（old）に入っていたノートの id を指しています。
    }
   });

  };

  const fetchNotes =async ()=>{
    setisLoading(true);
    const notes =await noteRepository.find(currentUser!.id);
    if (notes == null) return;
    notestore.set(notes);
    setisLoading(false);
  };

  const searchNotes = async(keyword:string)=>{
    const notes = await noteRepository.findByKeyword(currentUser!.id,keyword)
    if(notes ==null ) return;
    notestore.set(notes);
    setSearchResult(notes);
  };

  const moveToDetail =(noteId: number)=>{
    navigate(`/notes/${noteId}`);
    setIsShowModal(false);
  }
  
  if (currentUser == null) return <Navigate replace to="/signin" />
// 取得してストアに入れるところまで

// ＆＆でロード中でなければ、という形になる
  return (
    <div className="h-full flex">
      {!isLoading&& <SideBar onSearchButtonClicked={() => setIsShowModal(true)} />}
      <main className="flex-1 h-full overflow-y-auto">
        <Outlet />
        <SearchModal
          isOpen={isShowModal}
          notes={searchResult}
          onItemSelect={moveToDetail}
          onKeywordChanged={searchNotes}
          onClose={() =>setIsShowModal(false)}
        />
      </main>
    </div>
  );
};

export default Layout;
