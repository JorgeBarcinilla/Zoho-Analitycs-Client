export interface ZohoToken {
  tokenid: number;
  accesstoken: string;
  refreshtoken: string | null;
  apidomain: string | null;
  tokentype: string | null;
  expiresin: number;
  createdat: Date | string;
  expiresat: Date | string | null;
}
