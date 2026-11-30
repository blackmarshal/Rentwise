import { postAPIConnection } from "./ApiConnections";
import * as api from "./Api"

export const getProjectsList = async (props: any) => {
    return new Promise(async (resolve, reject) => {
        const inputBody = {
            "modelName": "project_access",
            "modifyResponse": true,
            "userWiseProjectListing": true,
            "whereCondition": {
                "user_id": props?.id
            },
            "relations": [
                {
                    "module": "projects",
                    "moduleAs": "projectDetails",
                    "required": true,
                    "whereCondition": {
                        "is_active": true
                    }
                }
            ]
        }
        postAPIConnection({ baseApi: api.baseApi, api: api.getProjectById, inputBody: inputBody }).then(async (res) => {
            resolve(res)
        }).catch((err) => {
            console.error("error", err);
            reject(err)
        })
    })
};