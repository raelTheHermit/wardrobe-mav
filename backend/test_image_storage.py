import io
import os
import tempfile
import unittest
from unittest.mock import Mock, patch

from PIL import Image

import app as app_package
from app import create_app
from app import routes


class ImageStorageTest(unittest.TestCase):
    def test_cloudinary_url_upload_and_media_cors(self):
        with tempfile.TemporaryDirectory() as media_dir:
            cloudinary_mock = Mock()
            with patch.dict(
                os.environ,
                {'CLOUDINARY_URL': 'cloudinary://key:secret@example-cloud'},
                clear=False,
            ), patch.object(app_package, 'cloudinary', cloudinary_mock):
                app = create_app(test_config={
                    'TESTING': True,
                    'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:',
                    'MEDIA_DIR': media_dir,
                })

            self.assertTrue(app.config['USE_CLOUDINARY'])
            cloudinary_mock.config.assert_called_once_with(secure=True)

            uploader = Mock()
            uploader.upload.return_value = {
                'secure_url': 'https://res.cloudinary.com/example/image/upload/garment.jpg'
            }
            with patch.object(routes, 'cloudinary', object()), patch.object(
                routes, 'cloudinary_uploader', uploader
            ):
                client = app.test_client()
                self.assertEqual(
                    client.get('/api/health').get_json()['imageStorage'],
                    'cloudinary',
                )
                garment = client.post(
                    '/api/wardrobe',
                    json={'name': 'Test garment', 'category': 'top'},
                )
                garment_id = garment.get_json()['item']['id']

                image_bytes = io.BytesIO()
                Image.new('RGB', (1, 1)).save(image_bytes, format='JPEG')
                image_bytes.seek(0)
                response = client.post(
                    f'/api/wardrobe/{garment_id}/image',
                    data={'image': (image_bytes, 'test.jpg')},
                    content_type='multipart/form-data',
                )

            self.assertEqual(response.status_code, 200)
            self.assertEqual(
                response.get_json()['item']['image_path'],
                'https://res.cloudinary.com/example/image/upload/garment.jpg',
            )
            uploader.upload.assert_called_once()
            self.assertEqual(os.listdir(media_dir), [])

            missing_image = app.test_client().get(
                '/media/not-on-disk.jpg',
                headers={'Origin': 'https://fitzii.vercel.app'},
            )
            self.assertEqual(missing_image.status_code, 404)
            self.assertEqual(
                missing_image.headers.get('Access-Control-Allow-Origin'),
                'https://fitzii.vercel.app',
            )


if __name__ == '__main__':
    unittest.main()
