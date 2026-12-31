package com.linkedInProject.userService.service;


import com.linkedInProject.userService.dto.LoginRequestDto;
import com.linkedInProject.userService.dto.SignupRequestDto;
import com.linkedInProject.userService.dto.UserDto;
import com.linkedInProject.userService.event.UserCreated;
import com.linkedInProject.userService.exception.BadRequestException;
import com.linkedInProject.userService.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import com.linkedInProject.userService.entity.User;
import org.mindrot.jbcrypt.BCrypt;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final JwtService jwtService;
    private final KafkaTemplate<Long, UserCreated> kafkaTemplate;

    public UserDto signUp(SignupRequestDto signupRequestDto){
        String email = normalizeEmail(signupRequestDto.getEmail());
        String name = signupRequestDto.getName();
        if (name == null || name.isBlank()) {
            throw new BadRequestException("Name is required");
        }
        if (userRepository.findByNormalizedEmail(email).isPresent()) {
            throw new BadRequestException("User already exists");
        }
        User user = modelMapper.map(signupRequestDto, User.class);
        user.setName(name.strip());
        user.setEmail(email);
        user.setPassword(BCrypt.hashpw(signupRequestDto.getPassword() , BCrypt.gensalt()));


        user = userRepository.save(user);

        UserCreated event = UserCreated.builder()
                .userId(user.getId())
                .name(user.getName())
                .build();
        kafkaTemplate.send("user_created_topic", event);

        return modelMapper.map(user, UserDto.class);

    }

    public String login (LoginRequestDto loginRequestDto){
        log.info("Login request for user with email: {}", loginRequestDto.getEmail());
        User user = userRepository.findByNormalizedEmail(normalizeEmail(loginRequestDto.getEmail())).orElseThrow(() -> new BadRequestException(
                "Incorrect email or password"));

        boolean isPasswordMatch = BCrypt.checkpw(loginRequestDto.getPassword(), user.getPassword());

        if(!isPasswordMatch) {
            throw new BadRequestException("Incorrect email or password");
        }

        return jwtService.generateAccessToken(user);


    }


    private static String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new BadRequestException("Email is required");
        }
        return email.strip().toLowerCase(java.util.Locale.ROOT);
    }
}
