import {arcadeReward,replayArcade,journeyDate,type ArcadeInput} from '@keling/shared';
import {getGuestWorkspace} from './guestData';
import {subscribeGuestSession} from './guestSession';
const awarded=new Map<string,number>();let day='',granted=0;
subscribeGuestSession(()=>{awarded.clear();day='';granted=0;});
export function claimGuestArcade(id:string,seed:number,ticks:number,inputs:ArcadeInput[]){
 const workspace=getGuestWorkspace();if(awarded.has(id))return awarded.get(id)!;
 const today=journeyDate(new Date());if(day!==today){day=today;granted=0;}
 const result=replayArcade('runner',seed,ticks,inputs),amount=arcadeReward(result.score,granted);granted+=amount;awarded.set(id,amount);workspace.user.crystals+=amount;return amount;
}
