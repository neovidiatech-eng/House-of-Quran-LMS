import api from "../../../lib/axios";
import type { GetStudentsParams } from "../../admin/services/StudentServices";
import type { Student, StudentsFetchResponse } from "../../../types/student";

interface ModeratorStudentsResponse {
    data: {
        students: {
            items: (Student | { student: Student | null })[];
            pagination: StudentsFetchResponse["data"]["pagination"];
        };
    };
}

export const getSupervisorStudentsModerators = async (params: GetStudentsParams = {}) => {
    const { data: response } = await api.get<ModeratorStudentsResponse>('/moderator/students', { params });
    const { students } = response.data;
    const items = students.items
        .map(item => 'student' in item ? item.student : item)
        .filter((student): student is Student => student != null);
    return { ...response, data: { ...response.data, students: { ...students, items } } };
}
