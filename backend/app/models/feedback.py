"""
QR geri bildirim modelleri.

FeedbackPage: bir işletmenin QR kodla açılan geri bildirim sayfası.
  public_code -> QR'daki adreste görünen, tahmin edilemeyen kısa kod (müşteri yalnızca yorum bırakabilir)
  owner_token -> yalnızca işletmenin cihazında saklanan gizli anahtar (yorumları okumak için gerekir)
Feedback: müşterinin bıraktığı puan ve yorum.
"""
from datetime import datetime

from app.models import db


class FeedbackPage(db.Model):
    __tablename__ = 'feedback_pages'

    id = db.Column(db.Integer, primary_key=True)
    public_code = db.Column(db.String(24), nullable=False, unique=True, index=True)
    owner_token = db.Column(db.String(64), nullable=False)
    place_id = db.Column(db.String(255), nullable=True, index=True)
    name = db.Column(db.String(150), nullable=False)
    category = db.Column(db.String(30), nullable=False, default='Restoran')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    entries = db.relationship('Feedback', backref='page', lazy=True, cascade='all, delete-orphan')

    def public_dict(self):
        return {'code': self.public_code, 'name': self.name, 'category': self.category}


class Feedback(db.Model):
    __tablename__ = 'feedbacks'

    id = db.Column(db.Integer, primary_key=True)
    page_id = db.Column(db.Integer, db.ForeignKey('feedback_pages.id', ondelete='CASCADE'), nullable=False, index=True)
    rating = db.Column(db.Integer, nullable=False)  # 1-5
    text = db.Column(db.Text, nullable=False, default='')
    author_name = db.Column(db.String(60), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    def as_review(self):
        """Analiz servisinin beklediği yorum yapısı."""
        return {
            'id': self.id,
            'author_name': self.author_name or 'QR misafiri',
            'rating': self.rating,
            'text': self.text,
            'relative_time_description': self.created_at.strftime('%d.%m.%Y') if self.created_at else '',
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'source': 'qr',
        }
