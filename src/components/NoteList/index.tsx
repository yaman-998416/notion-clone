
// 親コンポーネント、呼び出して渡す側です。DB から取ってきたノートのデータ（notes）を持っている
import { cn } from '@/lib/utils';
import { NoteItem } from './NoteItem';
import { useNoteStore } from '../../modules/notes/note.state';
import { useCurrentUserStore } from '../../modules/auth/current_user.state';
import { noteRepository } from '../../modules/notes/note.repository';
import { Note } from '../../modules/notes/note.entity';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';


interface NoteListProps {
  layer?: number;
  parentId?: number;
}

export function NoteList({ layer = 0, parentId }: NoteListProps) {
  const params =useParams();
  const id = params.id!=null ?parseInt(params.id):undefined;
  // params.id が null または undefined でないなら、数値に変換して id に入れる。
// そうでなければ undefined を入れる。
  const navigate =useNavigate();
  // 取得したnavigateを使ってページ遷移できる
  const noteStore =useNoteStore()
  const notes=noteStore.getAll();
  const {currentUser}=useCurrentUserStore();
  const [expanded, setExpanded]=useState<Map<number,boolean>>(new Map());
 

  const createChild =async(e:React.MouseEvent,parentId:number)=>{
e.stopPropagation();
const newNote =await noteRepository.create(currentUser!.id,{parentId});
noteStore.set([newNote])
setExpanded((prev)=>prev.set(parentId,true));
moveToDetail(newNote.id);
// 新しいノートを作った直後に詳細ページへ
};

const fetchChildren= async(e:React.MouseEvent, note:Note)=>{
  e.stopPropagation();
  const children = await noteRepository.find(currentUser!.id,note.id);
  if(children ==null) return;
  noteStore.set(children);
  setExpanded((prev)=>{
  const newExpanded =new Map(prev);
  newExpanded.set(note.id, !prev.get(note.id));
  return newExpanded;
  });
}

const deleteNote =async (e:React.MouseEvent,noteId:number)=>{
 e.stopPropagation ();
 await noteRepository.delete(noteId);
 noteStore.delete(noteId);
 navigate('/');

  // noteStore.set(
  //   noteStore.getAll().filter(note => note.id !== noteId)
  // );
};

// 以下、検索場０から呼び出し、渡して詳細ページ遷移できるよう
const moveToDetail =(noteId:number)=>{
  navigate(`/notes/${noteId}`);
  // `/notes/${noteId}` は 文字列中に変数を埋め込む書き方
  

  // const navigate =useNavigate();関数設定→ 子要素と結びつけてreturnに！
}

  return(
    <>
      <p
        className={cn(
          `hidden text-sm font-medium text-muted-foreground/80`,
          layer === 0 && 'hidden'
        )}
        style={{ paddingLeft: layer ? `${layer * 12 + 25}px` : undefined }}
      >
        ページがありません
      </p>
      {notes
    .filter((note:Note)=>note.parent_document==parentId)
    .map((note) => {
        return (
          <div key={note.id}>
            <NoteItem 
            note={note} 
            layer={layer} 
            isSelected={id ==note.id}
            expanded={expanded.get(note.id)}
            onClick={()=>moveToDetail(note.id)}
            onExpand={(e:React.MouseEvent)=>fetchChildren(e,note)}
            onCreate={(e)=>createChild(e,note.id)}
            onDelete={(e)=>deleteNote(e,note.id)}/>
          {expanded.get(note.id)&&(
          <NoteList layer= {layer +1 } parentId={note.id}/>
          )}
          </div>
        );
      })}
    </>
  );
}

