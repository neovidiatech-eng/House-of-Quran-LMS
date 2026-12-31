import { useQuery } from "@tanstack/react-query"
import { getSupervisorStudentsModerators } from "../services/studentsModeratorsServices"
import type { GetStudentsParams } from "../../admin/services/StudentServices"

export const useStudentsModerators = (options?: { enabled?: boolean }, params: GetStudentsParams = {}) => {
    return useQuery({
        queryKey: ['supervisor-students-moderators', params],
        queryFn: () => getSupervisorStudentsModerators(params),
        ...options
    })
}
