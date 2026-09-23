export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname.startsWith('/api/'))return AIService.handle(request,env,env.DB?new AIService.SqlCache(env.DB):null);
    return env.ASSETS.fetch(request);
  }
};
