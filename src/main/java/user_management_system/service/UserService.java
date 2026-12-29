package user_management_system.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import user_management_system.dto.LoginRequest;
import user_management_system.dto.RegisterRequest;
import user_management_system.dto.UserResponse;
import user_management_system.entity.User;
import user_management_system.exception.EmailAlreadyUsedException;
import user_management_system.exception.InvalidCredentialsException;
import user_management_system.repository.UserRepository;
import user_management_system.security.JwtUtil;

@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    public UserResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new EmailAlreadyUsedException();
        }

        User user = new User();
        user.setUserName(request.userName());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));

        try {
            return UserResponse.from(userRepository.saveAndFlush(user));
        } catch (DataIntegrityViolationException e) {
            // Another request registered the same email after the check above
            throw new EmailAlreadyUsedException();
        }
    }

    public String login(LoginRequest request) {
        return userRepository.findByEmail(request.email())
                .filter(user -> passwordEncoder.matches(request.password(), user.getPassword()))
                .map(user -> jwtUtil.generateToken(user.getEmail()))
                .orElseThrow(InvalidCredentialsException::new);
    }

    public UserResponse getByEmail(String email) {
        // A valid token can outlive its account
        return userRepository.findByEmail(email)
                .map(UserResponse::from)
                .orElseThrow(InvalidCredentialsException::new);
    }
}
