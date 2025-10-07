package ar.uba.fi.ingsoft1.product_example.user;

import ar.uba.fi.ingsoft1.product_example.common.exception.InvalidPasswordException;
import ar.uba.fi.ingsoft1.product_example.common.exception.UserAlreadyExistsException;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.EmailVerificationToken;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.EmailVerificationTokenRepository;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.RefreshTokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class UserServiceTest {

    private UserService userService;

    private static final String USERNAME = "user";
    private static final String PASSWORD = "password";
    private static final String NOMBRE = "nombre";
    private static final String APELLIDO = "apellido";
    private static final String EMAIL = "nombreapellido@gmail.com";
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
                .thenReturn(Optional.of(new User(USERNAME, passwordHash, NOMBRE, APELLIDO, EMAIL, EDAD, GENERO, DOMICILIO, Role.USER)));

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
    //login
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
        assertThrows(IllegalArgumentException.class,  () -> userService.loginUser(new UserLoginDTO(USERNAME, null)) );
    }

    //register
    @Test
    void createUser_WithValidData_ShouldSucceed() {
        UserCreateDTO validUser = new UserCreateDTO(
                "Jorge", "Goodpassword123", NOMBRE, APELLIDO, EMAIL, EDAD, GENERO, DOMICILIO, Role.USER
        );

        assertDoesNotThrow(() -> userService.createUser(validUser));
    }

    @Test
    void createUser_WithExistingUsername_ShouldThrowUserAlreadyExistsException() {
        UserCreateDTO existingUser = new UserCreateDTO(
                USERNAME, PASSWORD, NOMBRE, APELLIDO, EMAIL, EDAD, GENERO, DOMICILIO, Role.USER
        );

        UserAlreadyExistsException exception = assertThrows(
                UserAlreadyExistsException.class,
                () -> userService.createUser(existingUser)
        );

        assertTrue(exception.getMessage().contains(USERNAME));
    }

    @Test
    void createUser_WithWeakPassword_ShouldThrowInvalidPasswordException() {
        UserCreateDTO userWithWeakPassword = new UserCreateDTO(
                "Vicky", "weak", NOMBRE, APELLIDO, EMAIL, EDAD, GENERO, DOMICILIO, Role.USER
        );

        assertThrows(InvalidPasswordException.class,
                () -> userService.createUser(userWithWeakPassword));
    }

    @Test
    void createUser_WithShortPassword_ShouldThrowInvalidPasswordException() {
        UserCreateDTO userWithShortPassword = new UserCreateDTO(
                "Gabriela", "Pass1", NOMBRE, APELLIDO, EMAIL, EDAD, GENERO, DOMICILIO, Role.USER
        );

        assertThrows(InvalidPasswordException.class,
                () -> userService.createUser(userWithShortPassword));
    }

    @Test
    void createUser_WithPasswordNoUppercase_ShouldThrowInvalidPasswordException() {
        UserCreateDTO userWithoutUppercase = new UserCreateDTO(
                "Estefano", "password123", NOMBRE, APELLIDO, EMAIL, EDAD, GENERO, DOMICILIO, Role.USER
        );


        assertThrows(InvalidPasswordException.class,
                () -> userService.createUser(userWithoutUppercase));
    }

    @Test
    void createUser_WithPasswordNoNumbers_ShouldThrowInvalidPasswordException() {
        UserCreateDTO userWithoutNumbers = new UserCreateDTO(
                "Ramiro", "PasswordOnly", NOMBRE, APELLIDO, EMAIL, EDAD, GENERO, DOMICILIO, Role.USER
        );

        assertThrows(InvalidPasswordException.class,
                () -> userService.createUser(userWithoutNumbers));
    }
    // validacion de contrasena
    @Test
    void passwordValidation_ShouldRequireMinimum8Characters() {
        UserCreateDTO userWith7Chars = new UserCreateDTO(
               "Wendy", "Pass12A", NOMBRE, APELLIDO, EMAIL, EDAD, GENERO, DOMICILIO, Role.USER
        );

        assertThrows(InvalidPasswordException.class,
                () -> userService.createUser(userWith7Chars));
    }

    @Test
    void passwordValidation_ShouldRequireAtLeastOneUppercase() {
        UserCreateDTO userWithoutUppercase = new UserCreateDTO(
                "Agustin", "password123", NOMBRE, APELLIDO, EMAIL, EDAD, GENERO, DOMICILIO, Role.USER
        );

        assertThrows(InvalidPasswordException.class,
                () -> userService.createUser(userWithoutUppercase));
    }

    @Test
    void passwordValidation_ShouldRequireAtLeastOneNumber() {
        UserCreateDTO userWithoutNumbers = new UserCreateDTO(
                "Nicolas", "PasswordABC", NOMBRE, APELLIDO, EMAIL, EDAD, GENERO, DOMICILIO, Role.USER
        );

        assertThrows(InvalidPasswordException.class,
                () -> userService.createUser(userWithoutNumbers));
    }

    @Test
    void passwordValidation_WithValidPassword_ShouldSucceed() {
        UserCreateDTO userWithValidPassword = new UserCreateDTO(
                "Dana", "ValidPass123", NOMBRE, APELLIDO, EMAIL, EDAD, GENERO, DOMICILIO, Role.USER
        );

        assertDoesNotThrow(() -> userService.createUser(userWithValidPassword));
    }

    // casos borde

    @Test
    void createUser_WithNullData_ShouldHandleGracefully() {
        assertThrows(Exception.class, () -> userService.createUser(null));
    }

    @Test
    void verifyEmail_WithNullToken_ShouldReturnFalse() {
        boolean result = userService.verifyEmail(null);

        assertFalse(result);
    }

    @Test
    void verifyEmail_WithEmptyToken_ShouldReturnFalse() {
        boolean result = userService.verifyEmail("");

        assertFalse(result);
    }

    // TO-DO Verificacion de email

}