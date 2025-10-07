package ar.uba.fi.ingsoft1.product_example.user;

import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.EmailVerificationToken;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.EmailVerificationTokenRepository;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.RefreshTokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class UserServiceTest {

    private UserService userService;

    private static final String USERNAME = "user";
    private static final String PASSWORD = "password";
    private static final String NOMBRE = "nombre";
    private static final String APELLIDO = "apellido";
    private static final String EMIAL = "nombreapellido@gmail.com";
    private static final Integer EDAD = 20;
    private static final String GENERO = "MASCULINO";
    private static final String DOMICILIO = "CALLE 123";

    @BeforeEach
    void setup() {
        var passwordEncoder = new BCryptPasswordEncoder();
        var passwordHash = passwordEncoder.encode(PASSWORD);

        JavaMailSender mockMailSender = mock(JavaMailSender.class);
        EmailService emailService = new EmailService(mockMailSender);

        EmailVerificationTokenRepository emailVerificationTokenRepository = mock();

        UserRepository userRepository = mock();
        when(userRepository.findByUsername(anyString()))
                .thenReturn(Optional.empty());
        when(userRepository.findByUsername(USERNAME))
                .thenReturn(Optional.of(new User(USERNAME, passwordHash, NOMBRE, APELLIDO, EMIAL, EDAD, GENERO, DOMICILIO, Role.USER)));

        var key = "0".repeat(64);
        userService = new UserService(
                new JwtService(key, 1L),
                new BCryptPasswordEncoder(),
                userRepository,
                new RefreshTokenService(1L, 20, mock()),
                emailService,
                emailVerificationTokenRepository
        );
    }

    @Test
    void loginUser() {
        var response = userService.loginUser(new UserLoginDTO(USERNAME, PASSWORD));
        assertNotNull(response.orElseThrow());
    }

    @Test
    void loginWithWrongPassword() {
        var response = userService.loginUser(new UserLoginDTO(USERNAME, PASSWORD + "_wrong"));
        assertEquals(Optional.empty(), response);
    }

    @Test
    void loginNonexistentUser() {
        var response = userService.loginUser(new UserLoginDTO(USERNAME + "_wrong", PASSWORD));
        assertEquals(Optional.empty(), response);
    }

    @Test
    void loginWithEmptyUser() {
        var response = userService.loginUser(new UserLoginDTO("", PASSWORD));
        assertEquals(Optional.empty(), response);
    }

    @Test
    void loginWithNullUser() {
        var response = userService.loginUser(new UserLoginDTO(null, PASSWORD));
        assertEquals(Optional.empty(), response);
    }

    @Test
    void loginWithEmptyPassword() {
        var response = userService.loginUser(new UserLoginDTO(USERNAME, ""));
        assertEquals(Optional.empty(), response);
    }

    @Test
    void loginWithNullPassword() {
        var response = userService.loginUser(new UserLoginDTO(USERNAME, null));
        assertEquals(Optional.empty(), response);
    }

}