// 親 SUPABASEとの関係上
import { supabase } from "../../lib/supabase";

export const noteRepository = {
    async create(
        userId: string, 
        params:{title?:string, parentId?:number})
    {
         const {data,error}=await supabase.from('notes').insert([
            {
            user_id:userId,
            title: params.title,
            parent_document: params.parentId,
            },
        ])
        .select()
        .single();
        if(error !=null ) throw new Error(error.message);
        return data;
    },

    async find(userId: string,parentDocumentId?:number){
        const query = supabase
        .from('notes')
        .select()
        .eq("user_id",userId)
        .order('created_at',{ascending:false});
        const {data} =parentDocumentId!=null
         ? await query.eq("parent_document",parentDocumentId)
         : await query.is("parent_document",null);
   return data;
   },

   async findByKeyword (userId:string,keyword:string){
    // 引数をuserIDに限定するのは自分のドックスだけ検索可能にするため
    const {data}=await supabase
    .from ('notes')
    .select()
    .eq('user_id',userId)
    // %$前：ランダムなhugohuga huga検索で引っかかるみたいな仕組み
    .or(`title.ilike.%${keyword}%,content.ilike.%${keyword}$%`)
    .order('created_at',{ascending:false});
    return data;
   },


    //  自分のアカウント以外からはノート内容をアクセスできないように
    async findOne(userId:string,id:number){
        const { data } =await supabase
        .from('notes')
        .select()
        .eq('id',id)
        .eq('user_id',userId)
        .single();
    return data;

    },

    //  noteの中身を更新できるように
    async update(id:number,note:{title?:string; content?:string}){
        // const { data } の { }（中かっこ）は、**「オブジェクトの中から特定のプロパティ（要素）を取り出す」**ために使われています。
        const {data} = await supabase.from("notes").update(note)
        .eq('id',id)
        .select()
        .single();
        return data;
 },

 async delete(id:number){
    const {error} = await supabase.rpc('delete_children_notes_recursively',{
        note_id:id,}
    );
 if (error !==null)throw new Error(error.message);
return true;
 },
 };

   
