// Keep production's PORT contract and support development runners' --port option.
const args=process.argv.slice(2),index=args.indexOf('--port');
if(index>=0){
  const port=Number(args[index+1]);
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid development port');
  process.env.PORT=String(port);
}
require('../app');
