export interface RequestUserType {
    id:string,
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    status: string;
    createDate: Date;
    lastLogin: Date;
    privileges: string[];
}