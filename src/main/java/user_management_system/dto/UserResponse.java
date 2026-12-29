package user_management_system.dto;

import user_management_system.entity.User;

public record UserResponse(Long id, String userName, String email) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getUserName(), user.getEmail());
    }
}
