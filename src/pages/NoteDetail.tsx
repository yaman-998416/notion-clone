import { TitleInput } from '@/components/Titleinput';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useCurrentUserStore } from '../modules/auth/current_user.state';
import { useNoteStore } from '../modules/notes/note.state';
import { noteRepository } from '../modules/notes/note.repository';
import Editor from '../components/Editor';

// 親コンポーネント（ノート内容表示のでーた近い部分）

const NoteDetail = () => {
  // ノートの中身を取得するところを書いていくうう

  const params =useParams();
  const id = parseInt(params.id!);
  const[isLoading, setIsLoading]=useState(false);
  const {currentUser}=useCurrentUserStore();
  const noteStore = useNoteStore();
  const note=noteStore.getOne(id);

useEffect(()=>{
fetchOne()
},[id])

  const fetchOne = async()=>{
    setIsLoading(true);
    const note = await noteRepository.findOne(currentUser!.id,id);
    if (note == null )return;
    noteStore.set([note]);
    setIsLoading(false);
 };

//  ノートアップデート
  const updateNote= async(
    id:number,
    note:{title?:string; content?:string}
  )=>{
    const updatedNote= await noteRepository.update(id,note);
    if(updatedNote== null) return;
    noteStore.set([updatedNote]);
    return updatedNote;

  };
    

 
  if(isLoading ) return <div/>
  if(note ==null)return <div>note is not existed</div>
  console.log(note);
  
  
  return (
    <div className="pb-40 pt-20">
      <div className="md:max-w-3xl lg:md-max-w-4xl mx-auto">
        <TitleInput 
        initialData={note}
        onTitleChange={(title)=>updateNote(id,{title})}
        // onTitleChange={(title) => updateNote(id, { title })}
        />
        <Editor 
        initialContent={note.content}
        // initialContent(editor.tsxから受け取ってる)={note.content=supabase上の配列が文字列になったものが渡ってくる}
        onChange={(content)=>updateNote(id,{content})}
          // onchangeが起こった時、content)を引数に受け取り、その内容を使ってupdateNote関数を呼び出し、{
          // content}を更新する

          />
      </div>
    </div>
  );
};

export default NoteDetail;
