package user_management_system.security;

import org.springframework.stereotype.Component;

@Component
public class JwtUtil {
    private final String SECRET = "helloiamriponvideo";
    private final long EXPEIRATION = 1000 * 60 * 60 * 10;




}
