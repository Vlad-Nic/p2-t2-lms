CREATE TABLE review (
    id BIGINT NOT NULL AUTO_INCREMENT,
    enrollment_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    learner_id BIGINT NOT NULL,
    rating INT NOT NULL,
    content VARCHAR(2000) NULL,
    moderation_status VARCHAR(20) NOT NULL DEFAULT 'WAITING',
    moderated_by VARCHAR(100) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    modified_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    modified_by VARCHAR(100) NOT NULL DEFAULT 'system',
    CONSTRAINT pk_review PRIMARY KEY (id),
    CONSTRAINT uk_review_enrollment UNIQUE (enrollment_id),
    CONSTRAINT ck_review_rating CHECK (rating BETWEEN 1 AND 5),
    CONSTRAINT ck_review_moderation_status CHECK (moderation_status IN ('WAITING', 'PUBLISHED', 'HIDDEN')),
    CONSTRAINT fk_review_learner FOREIGN KEY (learner_id) REFERENCES users (id)
);

CREATE INDEX idx_review_course_status ON review (course_id, moderation_status);
