package user_management_system;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import user_management_system.entity.User;
import user_management_system.repository.UserRepository;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Transactional: every test rolls back, so no rows are left in the database
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthFlowTests {
    private static final String PASSWORD = "correct-horse";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    private final String email = "test-" + UUID.randomUUID() + "@example.com";

    private ResultActions postJson(String path, String body) throws Exception {
        return mockMvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private ResultActions register() throws Exception {
        return postJson("/api/auth/register",
                "{\"userName\":\"Test\",\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, PASSWORD));
    }

    private ResultActions login(String password) throws Exception {
        return postJson("/api/auth/login",
                "{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password));
    }

    @Test
    void registerDoesNotReturnPassword() throws Exception {
        register().andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void registerCannotOverwriteExistingAccount() throws Exception {
        register().andExpect(status().isOk());
        User victim = userRepository.findByEmail(email).orElseThrow();
        Long id = victim.getId();

        postJson("/api/auth/register",
                "{\"id\":%d,\"userName\":\"Attacker\",\"email\":\"other-%s\",\"password\":\"attacker-pass\"}"
                        .formatted(id, email));

        User after = userRepository.findById(id).orElseThrow();
        assertEquals(email, after.getEmail());
        assertEquals("Test", after.getUserName());
        login(PASSWORD).andExpect(status().isOk());
    }

    @Test
    void duplicateEmailIsConflict() throws Exception {
        register().andExpect(status().isOk());
        register().andExpect(status().isConflict())
                .andExpect(jsonPath("$.fieldErrors.email").exists());
    }

    @Test
    void invalidInputIsBadRequest() throws Exception {
        postJson("/api/auth/register", "{\"userName\":\"\",\"email\":\"nope\",\"password\":\"short\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.userName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    @Test
    void wrongPasswordAndUnknownEmailAreUnauthorized() throws Exception {
        login(PASSWORD).andExpect(status().isUnauthorized());
        register().andExpect(status().isOk());
        login("wrong-password").andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }

    @Test
    void meReturnsSignedInUser() throws Exception {
        register().andExpect(status().isOk());
        String token = login(PASSWORD).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        mockMvc.perform(get("/api/users/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void protectedRoutesRejectMissingOrBadToken() throws Exception {
        mockMvc.perform(get("/api/users/me")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/users/me").header("Authorization", "Bearer junk"))
                .andExpect(status().isUnauthorized());
    }
}
