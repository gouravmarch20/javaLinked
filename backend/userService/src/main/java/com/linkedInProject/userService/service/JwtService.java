package com.linkedInProject.userService.service;


import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;


//
import javax.crypto.SecretKey;
import java.util.Date;
import io.jsonwebtoken.Jwts;

//
import com.linkedInProject.userService.entity.User;
//TODO: HOW TO WHAT TO IMPORT
import org.springframework.beans.factory.annotation.Value;


@Service
public class JwtService {
    @Value("${jwt.secretKey}")

    private  String jwtSecretKey;

    private SecretKey getSecretKey(){
        return Keys.hmacShaKeyFor(jwtSecretKey.getBytes(StandardCharsets.UTF_8));
    }
    public String generateAccessToken(User user) {
        return Jwts.builder()
                .subject(user.getId().toString())
                .claim("email", user.getEmail())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 1000*60*60))
                .signWith(getSecretKey())
                .compact();
    }

}
