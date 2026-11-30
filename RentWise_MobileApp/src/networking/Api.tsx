var environment = "local"  // 1)testing 2)staging 3)production
var baseurl = ""
var baseApiUploadsUrl = ""
 
if (environment == "testing") {
    baseurl = 'https://bermadimsapi.disctesting.in/api/'
    baseApiUploadsUrl = 'https://bermadimsapi.disctesting.in/'
}
if (environment == "staging") {
    baseurl = 'https://bermadimsapi.disclive.in/api/'
    baseApiUploadsUrl = 'https://bermadimsapi.disclive.in/'
}
if (environment == "production") {
    baseurl = 'https://api.imsbermadize.in/api/'
    baseApiUploadsUrl = 'https://api.imsbermadize.in/'
}
if (environment == "local") {
    baseurl = 'https://charolette-noncorroborating-ila.ngrok-free.dev/api/'
    baseApiUploadsUrl = 'https://charolette-noncorroborating-ila.ngrok-free.dev/'
}
 
export const baseApi = baseurl;
export const baseApiUploads = baseApiUploadsUrl
 
export const getProjectById = "UserWiseProjectListing"